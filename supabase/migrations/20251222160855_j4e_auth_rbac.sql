-- Location: supabase/migrations/20251222160855_j4e_auth_rbac.sql
-- Schema Analysis: Empty database (FRESH_PROJECT)
-- Integration Type: Complete authentication with role-based access control
-- Dependencies: None (first migration)

-- =============================================================================
-- 1. ENUMS (Types must come first)
-- =============================================================================

CREATE TYPE public.user_role AS ENUM ('admin', 'business', 'member');
CREATE TYPE public.event_type AS ENUM ('online', 'offline', 'hybrid');
CREATE TYPE public.registration_status AS ENUM ('pending', 'confirmed', 'cancelled', 'attended');
CREATE TYPE public.business_status AS ENUM ('active', 'pending', 'suspended');

-- =============================================================================
-- 2. CORE TABLES (No foreign keys)
-- =============================================================================

-- User profiles (intermediary table for PostgREST compatibility)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role public.user_role DEFAULT 'member'::public.user_role NOT NULL,
    avatar_url TEXT,
    phone TEXT,
    location TEXT,
    bio TEXT,
    industry TEXT,
    company TEXT,
    designation TEXT,
    linkedin_url TEXT,
    twitter_url TEXT,
    facebook_url TEXT,
    website_url TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    email_verified BOOLEAN DEFAULT false NOT NULL,
    member_since TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =============================================================================
-- 3. BUSINESS TABLES (References profiles)
-- =============================================================================

CREATE TABLE public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    logo_url TEXT,
    cover_image_url TEXT,
    email TEXT,
    phone TEXT,
    website TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    postal_code TEXT,
    years_in_service INTEGER,
    employees_count INTEGER,
    annual_turnover DECIMAL(15,2),
    founded_year INTEGER,
    status public.business_status DEFAULT 'pending'::public.business_status NOT NULL,
    is_verified BOOLEAN DEFAULT false NOT NULL,
    verification_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =============================================================================
-- 4. MEMBER TABLES
-- =============================================================================

CREATE TABLE public.members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    business_stage TEXT,
    interests TEXT[],
    skills TEXT[],
    looking_for TEXT[],
    connections_count INTEGER DEFAULT 0 NOT NULL,
    events_attended INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE(profile_id)
);

-- =============================================================================
-- 5. EVENT TABLES
-- =============================================================================

CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_type public.event_type NOT NULL,
    category TEXT NOT NULL,
    banner_image_url TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    timezone TEXT DEFAULT 'UTC' NOT NULL,
    location TEXT,
    venue_name TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    country TEXT,
    online_link TEXT,
    max_attendees INTEGER,
    current_attendees INTEGER DEFAULT 0 NOT NULL,
    is_published BOOLEAN DEFAULT false NOT NULL,
    is_featured BOOLEAN DEFAULT false NOT NULL,
    registration_deadline TIMESTAMPTZ,
    tags TEXT[],
    speakers JSONB DEFAULT '[]'::jsonb,
    agenda JSONB DEFAULT '[]'::jsonb,
    policies TEXT,
    refund_policy TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    status public.registration_status DEFAULT 'pending'::public.registration_status NOT NULL,
    registered_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    attended_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    feedback TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    UNIQUE(event_id, user_id)
);

-- =============================================================================
-- 6. BLOG TABLES
-- =============================================================================

CREATE TABLE public.blogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content TEXT NOT NULL,
    excerpt TEXT,
    featured_image_url TEXT,
    category TEXT NOT NULL,
    tags TEXT[],
    is_published BOOLEAN DEFAULT false NOT NULL,
    published_at TIMESTAMPTZ,
    views_count INTEGER DEFAULT 0 NOT NULL,
    likes_count INTEGER DEFAULT 0 NOT NULL,
    comments_count INTEGER DEFAULT 0 NOT NULL,
    reading_time INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =============================================================================
-- 7. INDEXES (Performance optimization)
-- =============================================================================

-- Profiles indexes
CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_is_active ON public.profiles(is_active);

-- Businesses indexes
CREATE INDEX idx_businesses_owner_id ON public.businesses(owner_id);
CREATE INDEX idx_businesses_category ON public.businesses(category);
CREATE INDEX idx_businesses_status ON public.businesses(status);
CREATE INDEX idx_businesses_city ON public.businesses(city);

-- Members indexes
CREATE INDEX idx_members_profile_id ON public.members(profile_id);

-- Events indexes
CREATE INDEX idx_events_host_id ON public.events(host_id);
CREATE INDEX idx_events_event_type ON public.events(event_type);
CREATE INDEX idx_events_category ON public.events(category);
CREATE INDEX idx_events_start_date ON public.events(start_date);
CREATE INDEX idx_events_is_published ON public.events(is_published);

-- Event registrations indexes
CREATE INDEX idx_event_registrations_event_id ON public.event_registrations(event_id);
CREATE INDEX idx_event_registrations_user_id ON public.event_registrations(user_id);
CREATE INDEX idx_event_registrations_status ON public.event_registrations(status);

-- Blogs indexes
CREATE INDEX idx_blogs_author_id ON public.blogs(author_id);
CREATE INDEX idx_blogs_slug ON public.blogs(slug);
CREATE INDEX idx_blogs_category ON public.blogs(category);
CREATE INDEX idx_blogs_is_published ON public.blogs(is_published);
CREATE INDEX idx_blogs_published_at ON public.blogs(published_at DESC);

-- =============================================================================
-- 8. FUNCTIONS (Must come before RLS policies that reference them)
-- =============================================================================

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(required_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role::TEXT = required_role AND p.is_active = true
    )
$$;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role = 'admin'::public.user_role AND p.is_active = true
    )
$$;

-- Trigger function to create profile automatically
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'member'::public.user_role),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    );
    RETURN NEW;
END;
$$;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- =============================================================================
-- 9. TRIGGERS
-- =============================================================================

-- Trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Triggers for updated_at timestamps
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_businesses_updated_at
    BEFORE UPDATE ON public.businesses
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_members_updated_at
    BEFORE UPDATE ON public.members
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_events_updated_at
    BEFORE UPDATE ON public.events
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_blogs_updated_at
    BEFORE UPDATE ON public.blogs
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

-- =============================================================================
-- 10. ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 11. RLS POLICIES
-- =============================================================================

-- ============= PROFILES POLICIES =============
-- Pattern 1: Core user table - simple ownership only

-- Public can view active profiles
CREATE POLICY "public_view_profiles"
ON public.profiles
FOR SELECT
TO public
USING (is_active = true);

-- Users manage own profiles
CREATE POLICY "users_manage_own_profiles"
ON public.profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Admins have full access to all profiles
CREATE POLICY "admins_manage_all_profiles"
ON public.profiles
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============= BUSINESSES POLICIES =============
-- Pattern 4: Public read, owner/admin write

-- Public can view active businesses
CREATE POLICY "public_view_businesses"
ON public.businesses
FOR SELECT
TO public
USING (status = 'active'::public.business_status);

-- Business owners and admins can view all their businesses
CREATE POLICY "owners_view_own_businesses"
ON public.businesses
FOR SELECT
TO authenticated
USING (owner_id = auth.uid() OR public.is_admin());

-- Business role and owner can create businesses
CREATE POLICY "business_users_create_businesses"
ON public.businesses
FOR INSERT
TO authenticated
WITH CHECK (
    (owner_id = auth.uid() AND public.has_role('business'))
    OR public.is_admin()
);

-- Owners can update own businesses
CREATE POLICY "owners_update_own_businesses"
ON public.businesses
FOR UPDATE
TO authenticated
USING (owner_id = auth.uid() OR public.is_admin())
WITH CHECK (owner_id = auth.uid() OR public.is_admin());

-- Only admins can delete businesses
CREATE POLICY "admins_delete_businesses"
ON public.businesses
FOR DELETE
TO authenticated
USING (public.is_admin());

-- ============= MEMBERS POLICIES =============
-- Pattern 2: Simple user ownership

-- Public can view member profiles
CREATE POLICY "public_view_members"
ON public.members
FOR SELECT
TO public
USING (true);

-- Users manage their own member records
CREATE POLICY "users_manage_own_members"
ON public.members
FOR ALL
TO authenticated
USING (profile_id = auth.uid())
WITH CHECK (profile_id = auth.uid());

-- Admins have full access
CREATE POLICY "admins_manage_all_members"
ON public.members
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============= EVENTS POLICIES =============
-- Pattern 4: Public read, role-based write

-- Public can view published events
CREATE POLICY "public_view_published_events"
ON public.events
FOR SELECT
TO public
USING (is_published = true);

-- Authenticated users can view all events
CREATE POLICY "authenticated_view_all_events"
ON public.events
FOR SELECT
TO authenticated
USING (true);

-- Business users and admins can create events
CREATE POLICY "business_users_create_events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (
    (host_id = auth.uid() AND (public.has_role('business') OR public.has_role('member')))
    OR public.is_admin()
);

-- Hosts can update own events
CREATE POLICY "hosts_update_own_events"
ON public.events
FOR UPDATE
TO authenticated
USING (host_id = auth.uid() OR public.is_admin())
WITH CHECK (host_id = auth.uid() OR public.is_admin());

-- Hosts and admins can delete events
CREATE POLICY "hosts_delete_own_events"
ON public.events
FOR DELETE
TO authenticated
USING (host_id = auth.uid() OR public.is_admin());

-- ============= EVENT REGISTRATIONS POLICIES =============
-- Pattern 2: Simple user ownership

-- Users can view their own registrations
CREATE POLICY "users_view_own_registrations"
ON public.event_registrations
FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

-- Event hosts can view registrations for their events
CREATE POLICY "hosts_view_event_registrations"
ON public.event_registrations
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = event_registrations.event_id AND e.host_id = auth.uid()
    )
);

-- Members can create registrations for themselves
CREATE POLICY "members_create_registrations"
ON public.event_registrations
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Users can update their own registrations
CREATE POLICY "users_update_own_registrations"
ON public.event_registrations
FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.is_admin())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- Users can delete their own registrations
CREATE POLICY "users_delete_own_registrations"
ON public.event_registrations
FOR DELETE
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

-- ============= BLOGS POLICIES =============
-- Pattern 4: Public read, author/admin write

-- Public can view published blogs
CREATE POLICY "public_view_published_blogs"
ON public.blogs
FOR SELECT
TO public
USING (is_published = true);

-- Authenticated users can view all blogs
CREATE POLICY "authenticated_view_all_blogs"
ON public.blogs
FOR SELECT
TO authenticated
USING (true);

-- Members can create blogs
CREATE POLICY "members_create_blogs"
ON public.blogs
FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

-- Authors can update own blogs
CREATE POLICY "authors_update_own_blogs"
ON public.blogs
FOR UPDATE
TO authenticated
USING (author_id = auth.uid() OR public.is_admin())
WITH CHECK (author_id = auth.uid() OR public.is_admin());

-- Authors and admins can delete blogs
CREATE POLICY "authors_delete_own_blogs"
ON public.blogs
FOR DELETE
TO authenticated
USING (author_id = auth.uid() OR public.is_admin());

-- =============================================================================
-- 12. MOCK DATA
-- =============================================================================

DO $$
DECLARE
    admin_uuid UUID := gen_random_uuid();
    business_user_uuid UUID := gen_random_uuid();
    member_user_uuid UUID := gen_random_uuid();
    business_uuid UUID := gen_random_uuid();
    event_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users with all required fields
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        -- Admin user
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@j4e.com', crypt('Admin@2025', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Admin User", "role": "admin"}'::jsonb, 
         '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        -- Business user
        (business_user_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'business@j4e.com', crypt('Business@2025', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Business Owner", "role": "business"}'::jsonb,
         '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        -- Member user
        (member_user_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'member@j4e.com', crypt('Member@2025', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Member User", "role": "member"}'::jsonb,
         '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create sample business
    INSERT INTO public.businesses (id, owner_id, name, description, category, status, is_verified)
    VALUES (
        business_uuid,
        business_user_uuid,
        'Tech Solutions Inc',
        'Leading technology solutions provider for entrepreneurs',
        'Technology',
        'active'::public.business_status,
        true
    );

    -- Create sample member record
    INSERT INTO public.members (profile_id, business_stage, interests, skills)
    VALUES (
        member_user_uuid,
        'early-stage',
        ARRAY['networking', 'technology', 'funding'],
        ARRAY['marketing', 'sales', 'product development']
    );

    -- Create sample event
    INSERT INTO public.events (
        id, host_id, title, description, event_type, category,
        start_date, end_date, is_published
    ) VALUES (
        event_uuid,
        business_user_uuid,
        'Entrepreneurship Summit 2025',
        'Annual summit for entrepreneurs to network and learn',
        'hybrid'::public.event_type,
        'Networking',
        now() + interval '30 days',
        now() + interval '30 days' + interval '8 hours',
        true
    );

    -- Create sample event registration
    INSERT INTO public.event_registrations (event_id, user_id, status)
    VALUES (event_uuid, member_user_uuid, 'confirmed'::public.registration_status);

    -- Create sample blog
    INSERT INTO public.blogs (
        author_id, title, slug, content, excerpt, category, is_published, published_at
    ) VALUES (
        business_user_uuid,
        '10 Tips for Successful Networking',
        '10-tips-successful-networking',
        'Networking is essential for business growth. Here are 10 proven tips to help you build meaningful connections...',
        'Learn the essential networking strategies that successful entrepreneurs use',
        'Networking',
        true,
        now()
    );

END $$;