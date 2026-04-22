-- Migration: Consolidate event_registrations into event_rsvps
-- This migration safely migrates existing registration data to use event_rsvps as single source of truth

-- Step 1: Migrate existing event_registrations data to event_rsvps
-- Only migrate records that don't already exist in event_rsvps (based on event_id + user_id)
INSERT INTO public.event_rsvps (
  event_id,
  user_id,
  full_name,
  email,
  phone,
  payment_method,
  payment_status,
  status,
  created_at,
  updated_at
)
SELECT 
  er.event_id,
  er.user_id,
  COALESCE(p.full_name, 'Unknown'),
  COALESCE(p.email, 'unknown@example.com'),
  COALESCE(p.phone, ''),
  'cash_on_event'::text,
  CASE 
    WHEN er.status = 'confirmed' OR er.status = 'attended' THEN 'completed'::text
    WHEN er.status = 'cancelled' THEN 'pending'::text
    ELSE 'pending'::text
  END,
  CASE 
    WHEN er.status = 'cancelled' THEN 'cancelled'::text
    WHEN er.status = 'attended' THEN 'attended'::text
    ELSE 'registered'::text
  END,
  er.registered_at,
  COALESCE(er.attended_at, er.cancelled_at, er.registered_at)
FROM public.event_registrations er
LEFT JOIN public.profiles p ON p.id = er.user_id
WHERE NOT EXISTS (
  SELECT 1 FROM public.event_rsvps rsvp 
  WHERE rsvp.event_id = er.event_id 
  AND rsvp.user_id = er.user_id
);

-- Step 2: Add comment to event_registrations table indicating it's deprecated
COMMENT ON TABLE public.event_registrations IS 'DEPRECATED: Use event_rsvps table instead. This table is kept for historical reference only.';

-- Step 3: Create index on event_rsvps for performance (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'event_rsvps' 
    AND indexname = 'idx_event_rsvps_event_user'
  ) THEN
    CREATE INDEX idx_event_rsvps_event_user ON public.event_rsvps(event_id, user_id);
  END IF;
END $$;

-- Step 4: Create index on event_rsvps status for filtering
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'event_rsvps' 
    AND indexname = 'idx_event_rsvps_status'
  ) THEN
    CREATE INDEX idx_event_rsvps_status ON public.event_rsvps(status);
  END IF;
END $$;

-- Step 5: Add unique constraint to prevent duplicate registrations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'event_rsvps_event_user_unique'
  ) THEN
    ALTER TABLE public.event_rsvps 
    ADD CONSTRAINT event_rsvps_event_user_unique 
    UNIQUE (event_id, user_id);
  END IF;
END $$;