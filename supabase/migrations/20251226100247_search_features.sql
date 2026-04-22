-- Location: supabase/migrations/20251226100247_search_features.sql
-- Schema Analysis: Existing J4E schema with profiles, members, businesses tables
-- Integration Type: New module addition
-- Dependencies: public.profiles (existing)

-- 1. Create ENUM type for search entity
CREATE TYPE public.search_entity_type AS ENUM ('members', 'businesses');

-- 2. Create saved_searches table
CREATE TABLE public.saved_searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    search_name TEXT NOT NULL,
    entity_type public.search_entity_type NOT NULL DEFAULT 'members'::public.search_entity_type,
    
    -- Search query parameters stored as JSONB for flexibility
    search_query TEXT,
    filters JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Metadata
    is_favorite BOOLEAN DEFAULT false,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure unique search names per user
    CONSTRAINT unique_search_name_per_user UNIQUE (user_id, search_name)
);

-- 3. Create search_history table
CREATE TABLE public.search_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    entity_type public.search_entity_type NOT NULL DEFAULT 'members'::public.search_entity_type,
    
    -- Search parameters
    search_query TEXT,
    filters JSONB DEFAULT '{}'::jsonb,
    
    -- Results tracking
    results_count INTEGER DEFAULT 0,
    
    -- Metadata
    searched_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create indexes for performance
CREATE INDEX idx_saved_searches_user_id ON public.saved_searches(user_id);
CREATE INDEX idx_saved_searches_entity_type ON public.saved_searches(entity_type);
CREATE INDEX idx_saved_searches_favorite ON public.saved_searches(user_id, is_favorite) WHERE is_favorite = true;
CREATE INDEX idx_saved_searches_last_used ON public.saved_searches(user_id, last_used_at DESC);

CREATE INDEX idx_search_history_user_id ON public.search_history(user_id);
CREATE INDEX idx_search_history_entity_type ON public.search_history(entity_type);
CREATE INDEX idx_search_history_searched_at ON public.search_history(user_id, searched_at DESC);

-- 5. Create update trigger function for saved_searches
CREATE OR REPLACE FUNCTION public.update_saved_searches_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- 6. Create trigger for saved_searches
CREATE TRIGGER update_saved_searches_timestamp_trigger
    BEFORE UPDATE ON public.saved_searches
    FOR EACH ROW
    EXECUTE FUNCTION public.update_saved_searches_timestamp();

-- 7. Enable RLS
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;

-- 8. Create RLS policies for saved_searches (Pattern 2: Simple User Ownership)
CREATE POLICY "users_manage_own_saved_searches"
ON public.saved_searches
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 9. Create RLS policies for search_history (Pattern 2: Simple User Ownership)
CREATE POLICY "users_manage_own_search_history"
ON public.search_history
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 10. Create helper function to cleanup old search history (keep last 50 per user)
CREATE OR REPLACE FUNCTION public.cleanup_old_search_history()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM public.search_history
    WHERE id IN (
        SELECT id FROM (
            SELECT 
                id,
                ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY searched_at DESC) as rn
            FROM public.search_history
        ) sub
        WHERE rn > 50
    );
END;
$$;

-- 11. Add comment documentation
COMMENT ON TABLE public.saved_searches IS 'Stores user saved search configurations for quick access';
COMMENT ON TABLE public.search_history IS 'Tracks user search history for recent searches feature';
COMMENT ON COLUMN public.saved_searches.filters IS 'JSONB object storing filter parameters like {industry, location, skills, etc}';
COMMENT ON COLUMN public.search_history.filters IS 'JSONB snapshot of filters used in this search';
COMMENT ON FUNCTION public.cleanup_old_search_history() IS 'Maintains search history by keeping only the 50 most recent searches per user';