-- Location: supabase/migrations/20251224042300_j4e_messaging_analytics.sql
-- Schema Analysis: Existing tables (profiles, members, businesses, connections, events, blogs)
-- Integration Type: Addition - Messaging system + Analytics support
-- Dependencies: profiles table (for user relationships)

-- 1. ENUM Types
CREATE TYPE public.message_status AS ENUM ('sent', 'delivered', 'read');

-- 2. Conversations Table
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_one_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    participant_two_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_conversation CHECK (participant_one_id != participant_two_id)
);

-- 3. Messages Table
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    status public.message_status DEFAULT 'sent'::public.message_status,
    attachment_url TEXT,
    attachment_name TEXT,
    attachment_type TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Profile Views Table (for analytics)
CREATE TABLE public.profile_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    viewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Indexes
CREATE INDEX idx_conversations_participant_one ON public.conversations(participant_one_id);
CREATE INDEX idx_conversations_participant_two ON public.conversations(participant_two_id);
CREATE INDEX idx_conversations_last_message ON public.conversations(last_message_at DESC);
CREATE UNIQUE INDEX idx_conversations_unique_pair ON public.conversations(
    LEAST(participant_one_id, participant_two_id),
    GREATEST(participant_one_id, participant_two_id)
);

CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_status ON public.messages(status);

CREATE INDEX idx_profile_views_profile_id ON public.profile_views(profile_id);
CREATE INDEX idx_profile_views_viewer_id ON public.profile_views(viewer_id);
CREATE INDEX idx_profile_views_viewed_at ON public.profile_views(viewed_at DESC);

-- 6. Enable RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_views ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies for Conversations
CREATE POLICY "users_view_own_conversations"
ON public.conversations
FOR SELECT
TO authenticated
USING (
    participant_one_id = auth.uid() OR 
    participant_two_id = auth.uid()
);

CREATE POLICY "users_create_conversations"
ON public.conversations
FOR INSERT
TO authenticated
WITH CHECK (
    participant_one_id = auth.uid() OR 
    participant_two_id = auth.uid()
);

CREATE POLICY "users_update_own_conversations"
ON public.conversations
FOR UPDATE
TO authenticated
USING (
    participant_one_id = auth.uid() OR 
    participant_two_id = auth.uid()
)
WITH CHECK (
    participant_one_id = auth.uid() OR 
    participant_two_id = auth.uid()
);

-- 8. RLS Policies for Messages
CREATE POLICY "users_view_conversation_messages"
ON public.messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = messages.conversation_id
        AND (c.participant_one_id = auth.uid() OR c.participant_two_id = auth.uid())
    )
);

CREATE POLICY "users_create_messages"
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.conversations c
        WHERE c.id = conversation_id
        AND (c.participant_one_id = auth.uid() OR c.participant_two_id = auth.uid())
    )
);

CREATE POLICY "users_update_own_messages"
ON public.messages
FOR UPDATE
TO authenticated
USING (sender_id = auth.uid())
WITH CHECK (sender_id = auth.uid());

-- 9. RLS Policies for Profile Views
CREATE POLICY "users_view_own_profile_views"
ON public.profile_views
FOR SELECT
TO authenticated
USING (profile_id = auth.uid());

CREATE POLICY "users_create_profile_views"
ON public.profile_views
FOR INSERT
TO authenticated
WITH CHECK (viewer_id = auth.uid() OR viewer_id IS NULL);

-- 10. Triggers
CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE public.conversations
    SET last_message_at = NEW.created_at,
        updated_at = NEW.created_at
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER update_conversation_on_message
    AFTER INSERT ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_conversation_timestamp();

CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON public.conversations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_messages_updated_at
    BEFORE UPDATE ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at();

-- 11. Sample Conversations (reference existing users)
DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    conversation_id UUID := gen_random_uuid();
BEGIN
    -- Get two different existing profile IDs
    SELECT id INTO user1_id FROM public.profiles WHERE role = 'member' LIMIT 1;
    SELECT id INTO user2_id FROM public.profiles WHERE role = 'member' AND id != user1_id LIMIT 1 OFFSET 1;
    
    -- Only insert if we found two different users
    IF user1_id IS NOT NULL AND user2_id IS NOT NULL AND user1_id != user2_id THEN
        -- Create sample conversation
        INSERT INTO public.conversations (id, participant_one_id, participant_two_id)
        VALUES (conversation_id, user1_id, user2_id);
        
        -- Create sample messages
        INSERT INTO public.messages (conversation_id, sender_id, content, status)
        VALUES 
            (conversation_id, user1_id, 'Hi! I saw your profile and would love to connect.', 'read'::public.message_status),
            (conversation_id, user2_id, 'Thank you for reaching out! I would be happy to discuss collaboration opportunities.', 'read'::public.message_status),
            (conversation_id, user1_id, 'Great! When would be a good time for you?', 'delivered'::public.message_status);
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Sample data creation skipped: %', SQLERRM;
END $$;