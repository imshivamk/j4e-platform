-- Subscription Packages Migration
-- Creates subscription_plans, user_subscriptions, and subscription_payments tables
-- Includes RLS policies for admin management and user access

-- Create subscription tier enum
CREATE TYPE public.subscription_tier AS ENUM ('free', 'basic', 'professional', 'enterprise');

-- Create subscription status enum
CREATE TYPE public.subscription_status AS ENUM ('active', 'cancelled', 'expired', 'pending');

-- Create payment status enum for subscriptions
CREATE TYPE public.payment_status_type AS ENUM ('pending', 'completed', 'failed', 'refunded');

-- Create subscription_plans table (admin-controlled packages)
CREATE TABLE public.subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    tier public.subscription_tier NOT NULL DEFAULT 'basic'::public.subscription_tier,
    description TEXT,
    monthly_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    annual_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    features JSONB DEFAULT '[]'::jsonb,
    user_limit INTEGER,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create user_subscriptions table (tracks user purchases)
CREATE TABLE public.user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
    status public.subscription_status NOT NULL DEFAULT 'pending'::public.subscription_status,
    billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'annual')),
    start_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMPTZ,
    auto_renew BOOLEAN DEFAULT true,
    razorpay_subscription_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create subscription_payments table (payment history)
CREATE TABLE public.subscription_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES public.user_subscriptions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    payment_status public.payment_status_type NOT NULL DEFAULT 'pending'::public.payment_status_type,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    payment_method TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_subscription_plans_tier ON public.subscription_plans(tier);
CREATE INDEX idx_subscription_plans_is_active ON public.subscription_plans(is_active);
CREATE INDEX idx_user_subscriptions_user_id ON public.user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_plan_id ON public.user_subscriptions(plan_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions(status);
CREATE INDEX idx_subscription_payments_subscription_id ON public.subscription_payments(subscription_id);
CREATE INDEX idx_subscription_payments_user_id ON public.subscription_payments(user_id);

-- Enable RLS
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans
-- Public can view active plans
CREATE POLICY "public_view_active_plans"
ON public.subscription_plans
FOR SELECT
TO public
USING (is_active = true);

-- Admins can manage all plans
CREATE POLICY "admin_manage_subscription_plans"
ON public.subscription_plans
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- RLS Policies for user_subscriptions
-- Users can view their own subscriptions
CREATE POLICY "users_view_own_subscriptions"
ON public.user_subscriptions
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users can create their own subscriptions
CREATE POLICY "users_create_own_subscriptions"
ON public.user_subscriptions
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Users can update their own subscriptions
CREATE POLICY "users_update_own_subscriptions"
ON public.user_subscriptions
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Admins can view all subscriptions
CREATE POLICY "admin_view_all_subscriptions"
ON public.user_subscriptions
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- RLS Policies for subscription_payments
-- Users can view their own payments
CREATE POLICY "users_view_own_payments"
ON public.subscription_payments
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users can create their own payments
CREATE POLICY "users_create_own_payments"
ON public.subscription_payments
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Admins can view all payments
CREATE POLICY "admin_view_all_payments"
ON public.subscription_payments
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Insert default subscription plans
DO $$
DECLARE
    free_plan_id UUID := gen_random_uuid();
    basic_plan_id UUID := gen_random_uuid();
    professional_plan_id UUID := gen_random_uuid();
    enterprise_plan_id UUID := gen_random_uuid();
BEGIN
    INSERT INTO public.subscription_plans (id, name, tier, description, monthly_price, annual_price, features, user_limit, display_order, is_active)
    VALUES
        (
            free_plan_id,
            'Free',
            'free'::public.subscription_tier,
            'Perfect for getting started with basic networking',
            0,
            0,
            '[
                "Basic profile creation",
                "Connect with up to 50 members",
                "Join public events",
                "Access to community forums",
                "Basic search functionality"
            ]'::jsonb,
            50,
            1,
            true
        ),
        (
            basic_plan_id,
            'Basic Pro',
            'basic'::public.subscription_tier,
            'Enhanced networking for growing entrepreneurs',
            499,
            4990,
            '[
                "Everything in Free",
                "Connect with up to 200 members",
                "Host up to 2 events per month",
                "Enhanced profile visibility",
                "Advanced search filters",
                "Priority event registration",
                "Email support"
            ]'::jsonb,
            200,
            2,
            true
        ),
        (
            professional_plan_id,
            'Professional',
            'professional'::public.subscription_tier,
            'Complete solution for serious networkers',
            999,
            9990,
            '[
                "Everything in Basic Pro",
                "Unlimited connections",
                "Host unlimited events",
                "Premium profile badge",
                "Featured in member directory",
                "Analytics dashboard",
                "Priority support",
                "Custom branding options",
                "API access"
            ]'::jsonb,
            NULL,
            3,
            true
        ),
        (
            enterprise_plan_id,
            'Enterprise',
            'enterprise'::public.subscription_tier,
            'Custom solutions for organizations',
            2999,
            29990,
            '[
                "Everything in Professional",
                "Dedicated account manager",
                "Custom integrations",
                "White-label options",
                "Advanced analytics",
                "Team management",
                "SLA guarantee",
                "24/7 phone support",
                "Custom training sessions"
            ]'::jsonb,
            NULL,
            4,
            true
        );
    
    RAISE NOTICE 'Default subscription plans created successfully';
END $$;