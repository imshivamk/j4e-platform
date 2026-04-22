-- Location: supabase/migrations/20251224043717_j4e_otp_storage.sql
-- Schema Analysis: J4E platform with existing profiles table and email_verified field
-- Integration Type: Addition - OTP verification storage
-- Dependencies: profiles (existing table)

-- ✅ NEW TABLE: Store email OTP verification codes
CREATE TABLE public.email_otp_verification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    otp_code TEXT NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    verified BOOLEAN DEFAULT false,
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 5
);

-- Index for fast lookup by email and expiration
CREATE INDEX idx_email_otp_email ON public.email_otp_verification(email);
CREATE INDEX idx_email_otp_expires ON public.email_otp_verification(expires_at);
CREATE INDEX idx_email_otp_user_id ON public.email_otp_verification(user_id);

-- Enable RLS
ALTER TABLE public.email_otp_verification ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Users can only manage their own OTP codes
CREATE POLICY "users_insert_own_otp"
ON public.email_otp_verification
FOR INSERT
TO authenticated
WITH CHECK (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "users_select_own_otp"
ON public.email_otp_verification
FOR SELECT
TO authenticated
USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "users_update_own_otp"
ON public.email_otp_verification
FOR UPDATE
TO authenticated
USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- ✅ Function to clean expired OTP codes (auto-cleanup)
CREATE OR REPLACE FUNCTION public.cleanup_expired_otps()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM public.email_otp_verification
    WHERE expires_at < CURRENT_TIMESTAMP
    AND verified = false;
END;
$$;

-- ✅ Function to verify OTP and update profile
CREATE OR REPLACE FUNCTION public.verify_email_otp(
    p_email TEXT,
    p_otp_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_otp_record RECORD;
    v_user_id UUID;
BEGIN
    -- Get OTP record
    SELECT * INTO v_otp_record
    FROM public.email_otp_verification
    WHERE email = p_email
    AND otp_code = p_otp_code
    AND verified = false
    AND expires_at > CURRENT_TIMESTAMP
    ORDER BY created_at DESC
    LIMIT 1;

    -- Check if OTP exists
    IF v_otp_record IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Invalid or expired OTP code'
        );
    END IF;

    -- Check attempts
    IF v_otp_record.attempts >= v_otp_record.max_attempts THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Maximum verification attempts exceeded'
        );
    END IF;

    -- Get user ID from auth.users
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE email = p_email;

    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'User not found'
        );
    END IF;

    -- Mark OTP as verified
    UPDATE public.email_otp_verification
    SET verified = true
    WHERE id = v_otp_record.id;

    -- Update profile email_verified field
    UPDATE public.profiles
    SET email_verified = true
    WHERE id = v_user_id;

    RETURN jsonb_build_object(
        'success', true,
        'message', 'Email verified successfully'
    );
END;
$$;

-- ✅ Function to increment OTP attempts
CREATE OR REPLACE FUNCTION public.increment_otp_attempts(
    p_email TEXT,
    p_otp_code TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.email_otp_verification
    SET attempts = attempts + 1
    WHERE email = p_email
    AND otp_code = p_otp_code
    AND verified = false
    AND expires_at > CURRENT_TIMESTAMP;
END;
$$;

-- Create index for cleanup function performance
CREATE INDEX idx_email_otp_cleanup ON public.email_otp_verification(expires_at, verified);