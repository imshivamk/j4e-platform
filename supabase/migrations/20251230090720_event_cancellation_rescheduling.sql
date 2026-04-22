-- =====================================================
-- EVENT CANCELLATION & RESCHEDULING MIGRATION
-- =====================================================
-- Purpose: Add cancellation and rescheduling functionality
-- with automated email notifications for attendees
-- =====================================================

-- Add status and modification tracking columns to events table
ALTER TABLE events
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'rescheduled', 'postponed')),
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES profiles(id),
ADD COLUMN IF NOT EXISTS original_start_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS original_end_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS original_location TEXT,
ADD COLUMN IF NOT EXISTS reschedule_reason TEXT,
ADD COLUMN IF NOT EXISTS rescheduled_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rescheduled_by UUID REFERENCES profiles(id);

-- Create index for efficient status queries
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_cancelled_at ON events(cancelled_at);
CREATE INDEX IF NOT EXISTS idx_events_rescheduled_at ON events(rescheduled_at);

-- Create event_modifications table to track all changes
CREATE TABLE IF NOT EXISTS event_modifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    modification_type VARCHAR(20) NOT NULL CHECK (modification_type IN ('cancel', 'reschedule', 'postpone', 'location_change')),
    modified_by UUID NOT NULL REFERENCES profiles(id),
    reason TEXT,
    previous_start_date TIMESTAMPTZ,
    new_start_date TIMESTAMPTZ,
    previous_end_date TIMESTAMPTZ,
    new_end_date TIMESTAMPTZ,
    previous_location TEXT,
    new_location TEXT,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    notification_sent BOOLEAN DEFAULT false,
    notification_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for event_modifications
CREATE INDEX IF NOT EXISTS idx_event_modifications_event_id ON event_modifications(event_id);
CREATE INDEX IF NOT EXISTS idx_event_modifications_type ON event_modifications(modification_type);
CREATE INDEX IF NOT EXISTS idx_event_modifications_created_at ON event_modifications(created_at DESC);

-- Enable RLS for event_modifications
ALTER TABLE event_modifications ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Anyone can view event modifications
CREATE POLICY "Anyone can view event modifications"
ON event_modifications FOR SELECT
TO authenticated
USING (true);

-- RLS Policy: Only event hosts can create modifications
CREATE POLICY "Event hosts can create modifications"
ON event_modifications FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM events
        WHERE events.id = event_modifications.event_id
        AND events.host_id = auth.uid()
    )
);

-- Create notification_queue table for email notifications
CREATE TABLE IF NOT EXISTS notification_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_modification_id UUID REFERENCES event_modifications(id) ON DELETE CASCADE,
    recipient_user_id UUID NOT NULL REFERENCES profiles(id),
    recipient_email VARCHAR(255) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
    template_data JSONB,
    error_message TEXT,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for notification_queue
CREATE INDEX IF NOT EXISTS idx_notification_queue_status ON notification_queue(status);
CREATE INDEX IF NOT EXISTS idx_notification_queue_recipient ON notification_queue(recipient_user_id);
CREATE INDEX IF NOT EXISTS idx_notification_queue_created_at ON notification_queue(created_at DESC);

-- Enable RLS for notification_queue
ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view their own notifications
CREATE POLICY "Users can view their own notifications"
ON notification_queue FOR SELECT
TO authenticated
USING (recipient_user_id = auth.uid());

-- Function to handle event cancellation
CREATE OR REPLACE FUNCTION cancel_event(
    p_event_id UUID,
    p_cancellation_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_event RECORD;
    v_modification_id UUID;
    v_attendee RECORD;
    v_result JSONB;
BEGIN
    -- Check if user is the event host
    SELECT * INTO v_event
    FROM events
    WHERE id = p_event_id AND host_id = auth.uid();
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Event not found or you are not the host'
        );
    END IF;
    
    -- Check if event is already cancelled
    IF v_event.status = 'cancelled' THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Event is already cancelled'
        );
    END IF;
    
    -- Update event status
    UPDATE events
    SET status = 'cancelled',
        cancellation_reason = p_cancellation_reason,
        cancelled_at = NOW(),
        cancelled_by = auth.uid(),
        updated_at = NOW()
    WHERE id = p_event_id;
    
    -- Record modification
    INSERT INTO event_modifications (
        event_id,
        modification_type,
        modified_by,
        reason,
        previous_status,
        new_status
    )
    VALUES (
        p_event_id,
        'cancel',
        auth.uid(),
        p_cancellation_reason,
        v_event.status,
        'cancelled'
    )
    RETURNING id INTO v_modification_id;
    
    -- Queue notifications for all registered attendees
    FOR v_attendee IN
        SELECT DISTINCT
            er.user_id,
            p.email,
            p.full_name
        FROM event_registrations er
        JOIN profiles p ON p.id = er.user_id
        WHERE er.event_id = p_event_id
        AND er.status IN ('confirmed', 'pending')
    LOOP
        INSERT INTO notification_queue (
            event_modification_id,
            recipient_user_id,
            recipient_email,
            notification_type,
            template_data
        )
        VALUES (
            v_modification_id,
            v_attendee.user_id,
            v_attendee.email,
            'event_cancelled',
            jsonb_build_object(
                'event_id', p_event_id,
                'event_title', v_event.title,
                'event_date', v_event.start_date,
                'cancellation_reason', p_cancellation_reason,
                'attendee_name', v_attendee.full_name
            )
        );
    END LOOP;
    
    RETURN jsonb_build_object(
        'success', true,
        'modification_id', v_modification_id,
        'notifications_queued', (
            SELECT COUNT(*) FROM notification_queue
            WHERE event_modification_id = v_modification_id
        )
    );
END;
$$;

-- Function to handle event rescheduling
CREATE OR REPLACE FUNCTION reschedule_event(
    p_event_id UUID,
    p_new_start_date TIMESTAMPTZ,
    p_new_end_date TIMESTAMPTZ,
    p_new_location TEXT,
    p_reschedule_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_event RECORD;
    v_modification_id UUID;
    v_attendee RECORD;
    v_location_changed BOOLEAN;
BEGIN
    -- Check if user is the event host
    SELECT * INTO v_event
    FROM events
    WHERE id = p_event_id AND host_id = auth.uid();
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Event not found or you are not the host'
        );
    END IF;
    
    -- Check if event is cancelled
    IF v_event.status = 'cancelled' THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Cannot reschedule a cancelled event'
        );
    END IF;
    
    -- Check if location changed
    v_location_changed := (p_new_location IS NOT NULL AND p_new_location != v_event.location);
    
    -- Store original dates if not already stored
    IF v_event.original_start_date IS NULL THEN
        UPDATE events
        SET original_start_date = start_date,
            original_end_date = end_date,
            original_location = location
        WHERE id = p_event_id;
    END IF;
    
    -- Update event with new dates/location
    UPDATE events
    SET start_date = p_new_start_date,
        end_date = p_new_end_date,
        location = COALESCE(p_new_location, location),
        status = 'rescheduled',
        reschedule_reason = p_reschedule_reason,
        rescheduled_at = NOW(),
        rescheduled_by = auth.uid(),
        updated_at = NOW()
    WHERE id = p_event_id;
    
    -- Record modification
    INSERT INTO event_modifications (
        event_id,
        modification_type,
        modified_by,
        reason,
        previous_start_date,
        new_start_date,
        previous_end_date,
        new_end_date,
        previous_location,
        new_location,
        previous_status,
        new_status
    )
    VALUES (
        p_event_id,
        CASE WHEN v_location_changed THEN 'location_change' ELSE 'reschedule' END,
        auth.uid(),
        p_reschedule_reason,
        v_event.start_date,
        p_new_start_date,
        v_event.end_date,
        p_new_end_date,
        v_event.location,
        p_new_location,
        v_event.status,
        'rescheduled'
    )
    RETURNING id INTO v_modification_id;
    
    -- Queue notifications for all registered attendees
    FOR v_attendee IN
        SELECT DISTINCT
            er.user_id,
            p.email,
            p.full_name
        FROM event_registrations er
        JOIN profiles p ON p.id = er.user_id
        WHERE er.event_id = p_event_id
        AND er.status IN ('confirmed', 'pending')
    LOOP
        INSERT INTO notification_queue (
            event_modification_id,
            recipient_user_id,
            recipient_email,
            notification_type,
            template_data
        )
        VALUES (
            v_modification_id,
            v_attendee.user_id,
            v_attendee.email,
            'event_rescheduled',
            jsonb_build_object(
                'event_id', p_event_id,
                'event_title', v_event.title,
                'old_date', v_event.start_date,
                'new_date', p_new_start_date,
                'old_location', v_event.location,
                'new_location', p_new_location,
                'location_changed', v_location_changed,
                'reschedule_reason', p_reschedule_reason,
                'attendee_name', v_attendee.full_name
            )
        );
    END LOOP;
    
    RETURN jsonb_build_object(
        'success', true,
        'modification_id', v_modification_id,
        'notifications_queued', (
            SELECT COUNT(*) FROM notification_queue
            WHERE event_modification_id = v_modification_id
        )
    );
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION cancel_event TO authenticated;
GRANT EXECUTE ON FUNCTION reschedule_event TO authenticated;

-- Add helpful comments
COMMENT ON COLUMN events.status IS 'Event status: active, cancelled, rescheduled, postponed';
COMMENT ON COLUMN events.cancellation_reason IS 'Reason provided by host for cancellation';
COMMENT ON COLUMN events.reschedule_reason IS 'Reason provided by host for rescheduling';
COMMENT ON TABLE event_modifications IS 'Tracks all changes made to events for audit trail';
COMMENT ON TABLE notification_queue IS 'Queue for email notifications to attendees';
COMMENT ON FUNCTION cancel_event IS 'Cancels event and notifies all registered attendees';
COMMENT ON FUNCTION reschedule_event IS 'Reschedules event and notifies all registered attendees';