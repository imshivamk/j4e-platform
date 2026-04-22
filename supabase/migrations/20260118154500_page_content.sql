-- Page Content Management Migration
-- Stores dynamic content for static pages (About Us, Contact, etc.)

-- Create page_content table
CREATE TABLE public.page_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_slug TEXT NOT NULL UNIQUE,
    page_title TEXT NOT NULL,
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    meta_title TEXT,
    meta_description TEXT,
    is_published BOOLEAN DEFAULT true,
    last_modified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_page_slug CHECK (page_slug ~ '^[a-z0-9-]+$')
);

-- Create index for faster lookups
CREATE INDEX idx_page_content_slug ON public.page_content(page_slug);
CREATE INDEX idx_page_content_published ON public.page_content(is_published);

-- Enable RLS
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;

-- Public can read published pages
CREATE POLICY "public_can_read_published_pages"
ON public.page_content
FOR SELECT
TO public
USING (is_published = true);

-- Authenticated users can read all pages
CREATE POLICY "authenticated_can_read_all_pages"
ON public.page_content
FOR SELECT
TO authenticated
USING (true);

-- Admin users can manage all pages
CREATE POLICY "admin_can_manage_pages"
ON public.page_content
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_page_content_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- Trigger to auto-update timestamp
CREATE TRIGGER update_page_content_timestamp
    BEFORE UPDATE ON public.page_content
    FOR EACH ROW
    EXECUTE FUNCTION public.update_page_content_timestamp();

-- Insert initial page content for About Us and Contact pages
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Get first admin user
    SELECT id INTO admin_user_id 
    FROM public.profiles 
    WHERE role = 'admin' 
    LIMIT 1;

    -- Insert About Us page content
    INSERT INTO public.page_content (
        page_slug,
        page_title,
        content,
        meta_title,
        meta_description,
        is_published,
        last_modified_by
    ) VALUES (
        'about-us',
        'About Us',
        jsonb_build_object(
            'mission', jsonb_build_object(
                'title', 'Our Mission',
                'content', 'J4E (Join For Events) is a dynamic professional networking platform designed to connect like-minded individuals, foster meaningful collaborations, and create opportunities for growth. We believe in the power of community and the transformative impact of bringing people together.\n\nOur mission is to build a thriving ecosystem where professionals, entrepreneurs, and enthusiasts can discover events, expand their networks, and unlock new possibilities for personal and professional development.'
            ),
            'offerings', jsonb_build_object(
                'title', 'What We Offer',
                'items', jsonb_build_array(
                    jsonb_build_object('title', 'Event Discovery', 'description', 'Browse and attend curated events tailored to your interests and professional goals.'),
                    jsonb_build_object('title', 'Professional Networking', 'description', 'Connect with industry leaders, entrepreneurs, and peers in your field.'),
                    jsonb_build_object('title', 'Knowledge Sharing', 'description', 'Access blogs, discussions, and insights from community experts.'),
                    jsonb_build_object('title', 'Collaboration Opportunities', 'description', 'Find partners, mentors, and collaborators for your projects and ventures.')
                )
            ),
            'story', jsonb_build_object(
                'title', 'Our Story',
                'content', 'Founded with a vision to break down barriers in professional networking, J4E started as a small community of passionate individuals who believed that everyone deserves access to meaningful connections and opportunities.\n\nToday, we have grown into a vibrant platform serving thousands of members across various industries, hosting hundreds of events, and facilitating countless collaborations that have transformed careers and businesses.'
            ),
            'values', jsonb_build_object(
                'title', 'Our Values',
                'items', jsonb_build_array(
                    jsonb_build_object('title', 'Community First', 'description', 'We prioritize the needs and growth of our community members above all else.'),
                    jsonb_build_object('title', 'Inclusivity', 'description', 'We welcome professionals from all backgrounds, industries, and experience levels.'),
                    jsonb_build_object('title', 'Innovation', 'description', 'We continuously evolve our platform to meet the changing needs of modern professionals.'),
                    jsonb_build_object('title', 'Authenticity', 'description', 'We encourage genuine connections and meaningful interactions over superficial networking.')
                )
            )
        ),
        'About J4E - Professional Networking Platform',
        'Learn about J4E mission, values, and how we are building a thriving professional networking community.',
        true,
        admin_user_id
    );

    -- Insert Contact page content
    INSERT INTO public.page_content (
        page_slug,
        page_title,
        content,
        meta_title,
        meta_description,
        is_published,
        last_modified_by
    ) VALUES (
        'contact',
        'Contact Us',
        jsonb_build_object(
            'intro', jsonb_build_object(
                'title', 'Get In Touch',
                'content', 'We would love to hear from you! Whether you have questions, feedback, or need assistance, our team is here to help. Reach out to us through any of the channels below.'
            ),
            'contacts', jsonb_build_array(
                jsonb_build_object(
                    'title', 'General Inquiries',
                    'email', 'info@j4e.com',
                    'phone', '+1 (555) 123-4567'
                ),
                jsonb_build_object(
                    'title', 'Support',
                    'email', 'support@j4e.com',
                    'note', 'Response time: Within 24 hours'
                ),
                jsonb_build_object(
                    'title', 'Partnerships & Collaborations',
                    'email', 'partnerships@j4e.com'
                ),
                jsonb_build_object(
                    'title', 'Media & Press',
                    'email', 'press@j4e.com'
                )
            ),
            'office', jsonb_build_object(
                'title', 'Office Location',
                'address', 'J4E Headquarters\n123 Innovation Drive, Suite 500\nSan Francisco, CA 94105\nUnited States',
                'hours', 'Office Hours: Monday - Friday, 9:00 AM - 6:00 PM PST'
            ),
            'faq', jsonb_build_object(
                'title', 'Frequently Asked Questions',
                'content', 'Before reaching out, you might find answers to common questions in our Help Center.\n\nFor account-specific issues, please log in to your account and use the in-app support feature for faster assistance.'
            )
        ),
        'Contact J4E - Get In Touch',
        'Contact J4E for inquiries, support, partnerships, or media requests. We are here to help.',
        true,
        admin_user_id
    );

    RAISE NOTICE 'Page content initialized successfully';
END $$;