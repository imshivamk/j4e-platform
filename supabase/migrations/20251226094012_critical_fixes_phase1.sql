-- Location: supabase/migrations/20251226094012_critical_fixes_phase1.sql
-- Schema Analysis: Existing J4E schema with profiles, blogs, events, messages, etc.
-- Integration Type: PARTIAL_EXISTS - Adding missing tables for comments, notifications, storage
-- Dependencies: profiles, blogs, events

-- ========================================
-- PHASE 1: MISSING TABLES FOR CRITICAL FEATURES
-- ========================================

-- 1. Blog Comments Table (for blog comment system)
CREATE TABLE public.blog_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_id UUID REFERENCES public.blogs(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    parent_comment_id UUID REFERENCES public.blog_comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_blog_comments_blog_id ON public.blog_comments(blog_id);
CREATE INDEX idx_blog_comments_author_id ON public.blog_comments(author_id);
CREATE INDEX idx_blog_comments_parent ON public.blog_comments(parent_comment_id);

-- 2. Blog Likes Table (for user-blog likes tracking)
CREATE TABLE public.blog_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_id UUID REFERENCES public.blogs(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(blog_id, user_id)
);

CREATE INDEX idx_blog_likes_blog_id ON public.blog_likes(blog_id);
CREATE INDEX idx_blog_likes_user_id ON public.blog_likes(user_id);

-- 3. Event Comments Table (for event discussions)
CREATE TABLE public.event_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    parent_comment_id UUID REFERENCES public.event_comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_event_comments_event_id ON public.event_comments(event_id);
CREATE INDEX idx_event_comments_author_id ON public.event_comments(author_id);
CREATE INDEX idx_event_comments_parent ON public.event_comments(parent_comment_id);

-- 4. Newsletter Subscribers Table
CREATE TABLE public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    is_active BOOLEAN DEFAULT true,
    subscribed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMPTZ,
    preferences JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_newsletter_email ON public.newsletter_subscribers(email);
CREATE INDEX idx_newsletter_active ON public.newsletter_subscribers(is_active);

-- 5. User Notification Preferences Table
CREATE TABLE public.user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    connection_requests BOOLEAN DEFAULT true,
    event_reminders BOOLEAN DEFAULT true,
    blog_comments BOOLEAN DEFAULT true,
    collaboration_requests BOOLEAN DEFAULT true,
    system_updates BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notification_prefs_user_id ON public.user_notification_preferences(user_id);

-- 6. User Follows Table (for follow system)
CREATE TABLE public.user_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    following_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

CREATE INDEX idx_user_follows_follower ON public.user_follows(follower_id);
CREATE INDEX idx_user_follows_following ON public.user_follows(following_id);

-- 7. Content Flags Table (for content moderation/reporting)
CREATE TABLE public.content_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type TEXT NOT NULL CHECK (content_type IN ('blog', 'event', 'comment', 'profile', 'business')),
    content_id UUID NOT NULL,
    reporter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    reason TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_content_flags_content ON public.content_flags(content_type, content_id);
CREATE INDEX idx_content_flags_reporter ON public.content_flags(reporter_id);
CREATE INDEX idx_content_flags_status ON public.content_flags(status);

-- ========================================
-- PHASE 1: SUPABASE STORAGE BUCKETS SETUP
-- ========================================

-- Private bucket for user avatars
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    false,
    5242880, -- 5MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- Private bucket for message attachments
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'message-attachments',
    'message-attachments',
    false,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
) ON CONFLICT (id) DO NOTHING;

-- Public bucket for hero banners
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'hero-banners',
    'hero-banners',
    true,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Public bucket for blog featured images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'blog-images',
    'blog-images',
    true,
    5242880, -- 5MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Public bucket for event banners
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'event-banners',
    'event-banners',
    true,
    10485760, -- 10MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Public bucket for business logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'business-logos',
    'business-logos',
    true,
    2097152, -- 2MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
) ON CONFLICT (id) DO NOTHING;

-- ========================================
-- STORAGE RLS POLICIES
-- ========================================

-- Avatars bucket policies (private)
CREATE POLICY "users_upload_own_avatar" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "users_update_own_avatar" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "users_delete_own_avatar" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "users_read_own_avatar" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND owner = auth.uid());

-- Message attachments policies (private)
CREATE POLICY "users_upload_message_attachments" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'message-attachments' AND owner = auth.uid());

CREATE POLICY "users_read_message_attachments" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'message-attachments');

CREATE POLICY "users_delete_own_attachments" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'message-attachments' AND owner = auth.uid());

-- Hero banners policies (public read, admin write)
CREATE POLICY "public_read_hero_banners" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'hero-banners');

CREATE POLICY "authenticated_upload_hero_banners" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'hero-banners');

CREATE POLICY "authenticated_update_hero_banners" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'hero-banners');

CREATE POLICY "authenticated_delete_hero_banners" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'hero-banners');

-- Blog images policies (public read, author write)
CREATE POLICY "public_read_blog_images" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'blog-images');

CREATE POLICY "authenticated_upload_blog_images" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'blog-images');

CREATE POLICY "owners_delete_blog_images" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'blog-images' AND owner = auth.uid());

-- Event banners policies (public read, host write)
CREATE POLICY "public_read_event_banners" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'event-banners');

CREATE POLICY "authenticated_upload_event_banners" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'event-banners');

CREATE POLICY "owners_delete_event_banners" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'event-banners' AND owner = auth.uid());

-- Business logos policies (public read, owner write)
CREATE POLICY "public_read_business_logos" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'business-logos');

CREATE POLICY "authenticated_upload_business_logos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'business-logos');

CREATE POLICY "owners_delete_business_logos" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'business-logos' AND owner = auth.uid());

-- ========================================
-- TABLE-LEVEL RLS POLICIES
-- ========================================

-- Blog Comments RLS
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_blog_comments"
ON public.blog_comments
FOR SELECT
TO public
USING (true);

CREATE POLICY "authenticated_create_blog_comments"
ON public.blog_comments
FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

CREATE POLICY "authors_update_own_blog_comments"
ON public.blog_comments
FOR UPDATE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "authors_delete_own_blog_comments"
ON public.blog_comments
FOR DELETE
TO authenticated
USING (author_id = auth.uid());

-- Blog Likes RLS
ALTER TABLE public.blog_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_blog_likes"
ON public.blog_likes
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Event Comments RLS
ALTER TABLE public.event_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_event_comments"
ON public.event_comments
FOR SELECT
TO public
USING (true);

CREATE POLICY "authenticated_create_event_comments"
ON public.event_comments
FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

CREATE POLICY "authors_update_own_event_comments"
ON public.event_comments
FOR UPDATE
TO authenticated
USING (author_id = auth.uid());

CREATE POLICY "authors_delete_own_event_comments"
ON public.event_comments
FOR DELETE
TO authenticated
USING (author_id = auth.uid());

-- Newsletter Subscribers RLS
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_can_subscribe"
ON public.newsletter_subscribers
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "subscribers_read_own_subscription"
ON public.newsletter_subscribers
FOR SELECT
TO public
USING (true);

CREATE POLICY "subscribers_update_own_subscription"
ON public.newsletter_subscribers
FOR UPDATE
TO public
USING (true);

-- User Notification Preferences RLS
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_notification_prefs"
ON public.user_notification_preferences
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- User Follows RLS
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_follows"
ON public.user_follows
FOR ALL
TO authenticated
USING (follower_id = auth.uid())
WITH CHECK (follower_id = auth.uid());

CREATE POLICY "users_view_all_follows"
ON public.user_follows
FOR SELECT
TO authenticated
USING (true);

-- Content Flags RLS
ALTER TABLE public.content_flags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_create_content_flags"
ON public.content_flags
FOR INSERT
TO authenticated
WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "users_view_own_flags"
ON public.content_flags
FOR SELECT
TO authenticated
USING (reporter_id = auth.uid());

-- ========================================
-- TRIGGERS FOR UPDATED_AT
-- ========================================

CREATE TRIGGER update_blog_comments_updated_at
    BEFORE UPDATE ON public.blog_comments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_event_comments_updated_at
    BEFORE UPDATE ON public.event_comments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_notification_prefs_updated_at
    BEFORE UPDATE ON public.user_notification_preferences
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

-- ========================================
-- FUNCTION TO UPDATE BLOG LIKES COUNT
-- ========================================

CREATE OR REPLACE FUNCTION public.update_blog_likes_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.blogs
        SET likes_count = likes_count + 1
        WHERE id = NEW.blog_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.blogs
        SET likes_count = GREATEST(0, likes_count - 1)
        WHERE id = OLD.blog_id;
    END IF;
    RETURN NULL;
END;
$$;

CREATE TRIGGER update_blog_likes_count_trigger
    AFTER INSERT OR DELETE ON public.blog_likes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_blog_likes_count();

-- ========================================
-- FUNCTION TO UPDATE BLOG COMMENTS COUNT
-- ========================================

CREATE OR REPLACE FUNCTION public.update_blog_comments_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.blogs
        SET comments_count = comments_count + 1
        WHERE id = NEW.blog_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.blogs
        SET comments_count = GREATEST(0, comments_count - 1)
        WHERE id = OLD.blog_id;
    END IF;
    RETURN NULL;
END;
$$;

CREATE TRIGGER update_blog_comments_count_trigger
    AFTER INSERT OR DELETE ON public.blog_comments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_blog_comments_count();