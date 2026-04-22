-- Location: supabase/migrations/20251224041305_j4e_missing_tables.sql
-- Schema Analysis: Existing tables - profiles, members, businesses, blogs, events, event_registrations
-- Integration Type: Addition - Adding missing tables for connections, notifications, activities
-- Dependencies: profiles table (for user relationships)

-- ===============================================
-- 1. CUSTOM TYPES
-- ===============================================

CREATE TYPE public.connection_status AS ENUM ('pending', 'accepted', 'rejected', 'blocked');
CREATE TYPE public.notification_type AS ENUM ('connection_request', 'connection_accepted', 'event_invitation', 'blog_comment', 'collaboration_request', 'system');
CREATE TYPE public.activity_type AS ENUM ('profile_update', 'blog_post', 'event_creation', 'connection_made', 'business_update');
CREATE TYPE public.collaboration_status AS ENUM ('pending', 'accepted', 'rejected', 'completed');

-- ===============================================
-- 2. CORE TABLES
-- ===============================================

-- Connections table for member-to-member connections
CREATE TABLE public.connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status public.connection_status DEFAULT 'pending'::public.connection_status,
    message TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT different_users CHECK (requester_id != receiver_id),
    CONSTRAINT unique_connection UNIQUE (requester_id, receiver_id)
);

-- Notifications table for real-time user notifications
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type public.notification_type NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    related_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Activities table for activity feed/audit log
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type public.activity_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    related_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Collaboration requests table for business collaboration flows
CREATE TABLE public.collaboration_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    status public.collaboration_status DEFAULT 'pending'::public.collaboration_status,
    proposal TEXT NOT NULL,
    response_message TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- ===============================================
-- 3. INDEXES
-- ===============================================

CREATE INDEX idx_connections_requester_id ON public.connections(requester_id);
CREATE INDEX idx_connections_receiver_id ON public.connections(receiver_id);
CREATE INDEX idx_connections_status ON public.connections(status);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

CREATE INDEX idx_activities_user_id ON public.activities(user_id);
CREATE INDEX idx_activities_type ON public.activities(type);
CREATE INDEX idx_activities_created_at ON public.activities(created_at DESC);

CREATE INDEX idx_collaboration_requests_requester_id ON public.collaboration_requests(requester_id);
CREATE INDEX idx_collaboration_requests_business_id ON public.collaboration_requests(business_id);
CREATE INDEX idx_collaboration_requests_status ON public.collaboration_requests(status);

-- ===============================================
-- 4. ENABLE RLS
-- ===============================================

ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_requests ENABLE ROW LEVEL SECURITY;

-- ===============================================
-- 5. RLS POLICIES
-- ===============================================

-- Connections policies - users can see their own connections
CREATE POLICY "users_view_own_connections"
ON public.connections
FOR SELECT
TO authenticated
USING (requester_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "users_create_connections"
ON public.connections
FOR INSERT
TO authenticated
WITH CHECK (requester_id = auth.uid());

CREATE POLICY "users_update_own_connections"
ON public.connections
FOR UPDATE
TO authenticated
USING (requester_id = auth.uid() OR receiver_id = auth.uid())
WITH CHECK (requester_id = auth.uid() OR receiver_id = auth.uid());

-- Notifications policies - users can only see their own notifications
CREATE POLICY "users_manage_own_notifications"
ON public.notifications
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Activities policies - users can see their own activities
CREATE POLICY "users_view_own_activities"
ON public.activities
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "users_create_activities"
ON public.activities
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Collaboration requests policies
CREATE POLICY "users_view_collaboration_requests"
ON public.collaboration_requests
FOR SELECT
TO authenticated
USING (
    requester_id = auth.uid() OR 
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid())
);

CREATE POLICY "users_create_collaboration_requests"
ON public.collaboration_requests
FOR INSERT
TO authenticated
WITH CHECK (requester_id = auth.uid());

CREATE POLICY "business_owners_update_requests"
ON public.collaboration_requests
FOR UPDATE
TO authenticated
USING (
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid()) OR
    requester_id = auth.uid()
)
WITH CHECK (
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid()) OR
    requester_id = auth.uid()
);

-- ===============================================
-- 6. TRIGGERS
-- ===============================================

-- Trigger for connections updated_at
CREATE TRIGGER update_connections_updated_at
    BEFORE UPDATE ON public.connections
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Trigger for collaboration_requests updated_at
CREATE TRIGGER update_collaboration_requests_updated_at
    BEFORE UPDATE ON public.collaboration_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- ===============================================
-- 7. MOCK DATA
-- ===============================================

DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    business1_id UUID;
BEGIN
    -- Get TWO DIFFERENT existing user IDs
    SELECT id INTO user1_id FROM public.profiles ORDER BY created_at LIMIT 1;
    SELECT id INTO user2_id FROM public.profiles 
    WHERE id != user1_id  -- Ensure different user
    ORDER BY created_at LIMIT 1;
    
    SELECT id INTO business1_id FROM public.businesses LIMIT 1;

    -- Only proceed if we have TWO DIFFERENT users
    IF user1_id IS NOT NULL AND user2_id IS NOT NULL AND user1_id != user2_id THEN
        -- Create sample connection
        INSERT INTO public.connections (requester_id, receiver_id, status, message)
        VALUES
            (user1_id, user2_id, 'accepted'::public.connection_status, 'Great to connect with you!');

        -- Create sample notifications
        INSERT INTO public.notifications (user_id, type, title, message, related_id)
        VALUES
            (user1_id, 'connection_accepted'::public.notification_type, 'New Connection', 'Your connection request was accepted', user2_id),
            (user1_id, 'system'::public.notification_type, 'Welcome to J4E', 'Complete your profile to get started', NULL);

        -- Create sample activities
        INSERT INTO public.activities (user_id, type, title, description)
        VALUES
            (user1_id, 'connection_made'::public.activity_type, 'Made a new connection', 'Connected with another member'),
            (user1_id, 'profile_update'::public.activity_type, 'Updated profile', 'Profile information updated');

        -- Create sample collaboration request if business exists
        IF business1_id IS NOT NULL THEN
            INSERT INTO public.collaboration_requests (requester_id, business_id, proposal)
            VALUES
                (user1_id, business1_id, 'I would like to collaborate on a new project focusing on digital transformation.');
        END IF;
    END IF;
END $$;

-- ===============================================
-- 8. COMMENTS
-- ===============================================

COMMENT ON TABLE public.connections IS 'Stores member-to-member connection relationships';
COMMENT ON TABLE public.notifications IS 'Real-time notifications for users';
COMMENT ON TABLE public.activities IS 'Activity feed and audit log for user actions';
COMMENT ON TABLE public.collaboration_requests IS 'Business collaboration requests between members and businesses';