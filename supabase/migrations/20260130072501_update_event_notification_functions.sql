-- Migration: Update event notification functions to use event_rsvps
-- This updates the database functions that send notifications to use the new event_rsvps table

-- Update notify_attendees_of_cancellation function
CREATE OR REPLACE FUNCTION public.notify_attendees_of_cancellation(p_event_id UUID, p_reason TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_event_title TEXT;
    v_event_date TIMESTAMPTZ;
    v_attendee RECORD;
BEGIN
    -- Get event details
    SELECT title, start_date INTO v_event_title, v_event_date
    FROM events
    WHERE id = p_event_id;

    -- Queue notifications for all registered attendees
    FOR v_attendee IN
        SELECT 
            er.user_id,
            p.email,
            p.full_name
        FROM event_rsvps er
        JOIN profiles p ON p.id = er.user_id
        WHERE er.event_id = p_event_id
        AND er.status IN ('registered', 'attended')
    LOOP
        INSERT INTO notification_queue (
            recipient_user_id,
            recipient_email,
            notification_type,
            template_data,
            status
        ) VALUES (
            v_attendee.user_id,
            v_attendee.email,
            'event_cancelled',
            jsonb_build_object(
                'userName', v_attendee.full_name,
                'eventTitle', v_event_title,
                'eventDate', v_event_date,
                'cancellationReason', p_reason
            ),
            'pending'
        );
    END LOOP;
END;
$$;

-- Update notify_attendees_of_reschedule function
CREATE OR REPLACE FUNCTION public.notify_attendees_of_reschedule(
    p_event_id UUID,
    p_old_start_date TIMESTAMPTZ,
    p_new_start_date TIMESTAMPTZ,
    p_old_end_date TIMESTAMPTZ,
    p_new_end_date TIMESTAMPTZ,
    p_old_location TEXT,
    p_new_location TEXT,
    p_reason TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_event_title TEXT;
    v_attendee RECORD;
BEGIN
    -- Get event title
    SELECT title INTO v_event_title
    FROM events
    WHERE id = p_event_id;

    -- Queue notifications for all registered attendees
    FOR v_attendee IN
        SELECT 
            er.user_id,
            p.email,
            p.full_name
        FROM event_rsvps er
        JOIN profiles p ON p.id = er.user_id
        WHERE er.event_id = p_event_id
        AND er.status IN ('registered', 'attended')
    LOOP
        INSERT INTO notification_queue (
            recipient_user_id,
            recipient_email,
            notification_type,
            template_data,
            status
        ) VALUES (
            v_attendee.user_id,
            v_attendee.email,
            'event_rescheduled',
            jsonb_build_object(
                'userName', v_attendee.full_name,
                'eventTitle', v_event_title,
                'oldStartDate', p_old_start_date,
                'newStartDate', p_new_start_date,
                'oldEndDate', p_old_end_date,
                'newEndDate', p_new_end_date,
                'oldLocation', p_old_location,
                'newLocation', p_new_location,
                'rescheduleReason', p_reason
            ),
            'pending'
        );
    END LOOP;
END;
$$;