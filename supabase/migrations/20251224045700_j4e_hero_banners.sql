-- Location: supabase/migrations/20251224045700_j4e_hero_banners.sql
-- Schema Analysis: Existing J4E schema with profiles, events, blogs, businesses
-- Integration Type: ADDITIVE - Adding hero banners table for dynamic carousel content
-- Dependencies: profiles table (for created_by reference)

-- ========================
-- 1. ENUM TYPES
-- ========================

CREATE TYPE public.banner_status AS ENUM ('draft', 'active', 'inactive', 'scheduled');

-- ========================
-- 2. CORE TABLES
-- ========================

CREATE TABLE public.hero_banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    cta_text TEXT NOT NULL,
    cta_action TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    status public.banner_status DEFAULT 'active'::public.banner_status,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_date_range CHECK (end_date IS NULL OR start_date IS NULL OR end_date > start_date)
);

-- ========================
-- 3. INDEXES
-- ========================

CREATE INDEX idx_hero_banners_status ON public.hero_banners(status);
CREATE INDEX idx_hero_banners_display_order ON public.hero_banners(display_order);
CREATE INDEX idx_hero_banners_dates ON public.hero_banners(start_date, end_date);
CREATE INDEX idx_hero_banners_created_by ON public.hero_banners(created_by);

-- ========================
-- 4. ENABLE RLS
-- ========================

ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;

-- ========================
-- 5. RLS POLICIES
-- ========================

-- Public can view active banners
CREATE POLICY "public_view_active_banners"
ON public.hero_banners
FOR SELECT
TO public
USING (
    status = 'active'::public.banner_status AND
    (start_date IS NULL OR start_date <= CURRENT_TIMESTAMP) AND
    (end_date IS NULL OR end_date >= CURRENT_TIMESTAMP)
);

-- Authenticated users can view all banners
CREATE POLICY "authenticated_view_all_banners"
ON public.hero_banners
FOR SELECT
TO authenticated
USING (true);

-- Admins can manage all banners (using Pattern 6 - Role-Based Access with auth.users metadata)
CREATE POLICY "admin_manage_all_banners"
ON public.hero_banners
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM auth.users au
        WHERE au.id = auth.uid() 
        AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM auth.users au
        WHERE au.id = auth.uid() 
        AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
);

-- ========================
-- 6. TRIGGERS
-- ========================

CREATE TRIGGER update_hero_banners_updated_at
BEFORE UPDATE ON public.hero_banners
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

-- ========================
-- 7. MOCK DATA
-- ========================

DO $$
DECLARE
    admin_id UUID;
BEGIN
    -- Get an existing admin user ID
    SELECT id INTO admin_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
    
    -- If no admin found, use first available user
    IF admin_id IS NULL THEN
        SELECT id INTO admin_id FROM public.profiles LIMIT 1;
    END IF;

    -- Insert hero banner slides
    INSERT INTO public.hero_banners (
        title, 
        description, 
        image_url, 
        image_alt, 
        cta_text, 
        cta_action, 
        display_order, 
        status,
        created_by
    ) VALUES
        (
            'Connect with Entrepreneurs Worldwide',
            'Join a thriving community of business leaders, innovators, and entrepreneurs. Build meaningful connections that drive your business forward.',
            'https://img.rocket.new/generatedImages/rocket_gen_img_171170bd3-1764687877901.png',
            'Diverse group of professional entrepreneurs collaborating around modern conference table with laptops and documents in bright office space',
            'Join Network',
            '/authentication',
            1,
            'active'::public.banner_status,
            admin_id
        ),
        (
            'Attend Exclusive Business Events',
            'Access premium networking events, workshops, and conferences designed specifically for entrepreneurs. Learn from industry experts and expand your network.',
            'https://img.rocket.new/generatedImages/rocket_gen_img_1c5b98df7-1764882794727.png',
            'Large professional business conference with hundreds of attendees seated in modern auditorium watching presentation on large screen',
            'Explore Events',
            '/events-listing',
            2,
            'active'::public.banner_status,
            admin_id
        ),
        (
            'Find Your Perfect Business Partner',
            'Discover cofounders, mentors, and strategic partners who share your vision. Our advanced matching system connects you with the right people at the right time.',
            'https://img.rocket.new/generatedImages/rocket_gen_img_1d1c32be2-1764692413988.png',
            'Two professional business partners shaking hands across desk in modern office with city skyline visible through large windows',
            'Find Partners',
            '/member-directory',
            3,
            'active'::public.banner_status,
            admin_id
        ),
        (
            'Grow Your Business Together',
            'Share knowledge, collaborate on projects, and accelerate your business growth. Access resources, insights, and opportunities that matter to entrepreneurs.',
            'https://img.rocket.new/generatedImages/rocket_gen_img_1599a0ffc-1764795742046.png',
            'Successful business team celebrating achievement with raised hands in modern startup office with glass walls and collaborative workspace',
            'Start Growing',
            '/authentication',
            4,
            'active'::public.banner_status,
            admin_id
        );
END $$;