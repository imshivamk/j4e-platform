-- Event RSVPs Migration
-- Creates event_rsvps table with payment method selection
-- Includes RLS policies for user access control

-- Create event_rsvps table
CREATE TABLE public.event_rsvps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cash_on_event', 'upi', 'credit_card', 'debit_card', 'net_banking')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'attended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, user_id)
);

-- Create indexes for performance
CREATE INDEX idx_event_rsvps_event_id ON public.event_rsvps(event_id);
CREATE INDEX idx_event_rsvps_user_id ON public.event_rsvps(user_id);
CREATE INDEX idx_event_rsvps_status ON public.event_rsvps(status);

-- Enable RLS
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can view their own RSVPs
CREATE POLICY "users_view_own_rsvps"
ON public.event_rsvps
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users can create their own RSVPs
CREATE POLICY "users_create_own_rsvps"
ON public.event_rsvps
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Users can update their own RSVPs
CREATE POLICY "users_update_own_rsvps"
ON public.event_rsvps
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Users can delete their own RSVPs
CREATE POLICY "users_delete_own_rsvps"
ON public.event_rsvps
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- Event hosts can view all RSVPs for their events
CREATE POLICY "hosts_view_event_rsvps"
ON public.event_rsvps
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = event_rsvps.event_id
        AND e.host_id = auth.uid()
    )
);

-- Mock data for testing
DO $$
DECLARE
    test_event_id UUID;
    test_user_id UUID;
BEGIN
    -- Get existing event and user
    SELECT id INTO test_event_id FROM public.events LIMIT 1;
    SELECT id INTO test_user_id FROM public.profiles WHERE email = 'user@example.com' LIMIT 1;

    -- Create sample RSVP if event and user exist
    IF test_event_id IS NOT NULL AND test_user_id IS NOT NULL THEN
        INSERT INTO public.event_rsvps (
            event_id,
            user_id,
            full_name,
            email,
            phone,
            payment_method,
            payment_status,
            status
        ) VALUES (
            test_event_id,
            test_user_id,
            'Test User',
            'user@example.com',
            '+1234567890',
            'cash_on_event',
            'pending',
            'registered'
        )
        ON CONFLICT (event_id, user_id) DO NOTHING;
    END IF;
END $$;