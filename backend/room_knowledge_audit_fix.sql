-- ============================================================================
-- ROOM KNOWLEDGE AUDIT/FIX
-- Run after room_knowledge_schema.sql if Supabase schema export shows missing
-- indexes, checks, cascade behavior, or storage/RLS policies.
-- ============================================================================

-- 1. Ensure important indexes exist
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id
ON chat_messages(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_attachments_session_id
ON chat_attachments(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_attachments_file_role
ON chat_attachments(file_role);

CREATE INDEX IF NOT EXISTS idx_chat_attachments_processing_status
ON chat_attachments(processing_status);

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_session_id
ON chat_file_chunks(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_attachment_id
ON chat_file_chunks(attachment_id);

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_search_vector
ON chat_file_chunks USING GIN(search_vector);

CREATE INDEX IF NOT EXISTS idx_chat_file_relations_session_id
ON chat_file_relations(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_file_usages_session_id
ON chat_file_usages(session_id);

CREATE INDEX IF NOT EXISTS idx_file_processing_jobs_session_id
ON file_processing_jobs(session_id);

CREATE INDEX IF NOT EXISTS idx_file_processing_jobs_status
ON file_processing_jobs(status);

-- 2. Ensure relation/chunk integrity checks exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chat_file_chunks_attachment_chunk_unique'
    ) THEN
        ALTER TABLE chat_file_chunks
        ADD CONSTRAINT chat_file_chunks_attachment_chunk_unique
        UNIQUE (attachment_id, chunk_index);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chat_file_relations_no_self_relation'
    ) THEN
        ALTER TABLE chat_file_relations
        ADD CONSTRAINT chat_file_relations_no_self_relation
        CHECK (source_attachment_id <> target_attachment_id);
    END IF;
END $$;

-- 3. Ensure search_vector is maintained if it is not a generated column.
-- If search_vector is generated, the trigger is intentionally not created.
-- If search_vector is a normal column, this trigger keeps it synced.
CREATE OR REPLACE FUNCTION public.set_chat_file_chunk_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.content, ''));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_chat_file_chunks_search_vector ON chat_file_chunks;

DO $$
DECLARE
    column_is_generated TEXT;
BEGIN
    SELECT c.is_generated
    INTO column_is_generated
    FROM information_schema.columns AS c
    WHERE c.table_schema = 'public'
      AND c.table_name = 'chat_file_chunks'
      AND c.column_name = 'search_vector';

    IF COALESCE(column_is_generated, 'NEVER') = 'NEVER' THEN
        CREATE TRIGGER trg_chat_file_chunks_search_vector
        BEFORE INSERT OR UPDATE OF content ON chat_file_chunks
        FOR EACH ROW
        EXECUTE FUNCTION public.set_chat_file_chunk_search_vector();
    END IF;
END $$;

-- 4. Ensure RLS is enabled on room knowledge tables
ALTER TABLE chat_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_file_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_file_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_file_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_processing_jobs ENABLE ROW LEVEL SECURITY;

-- 5. Ensure read policies for user-owned chat room data
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_attachments'
        AND policyname = 'Users can view own attachments'
    ) THEN
        CREATE POLICY "Users can view own attachments"
        ON chat_attachments FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_attachments.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_file_chunks'
        AND policyname = 'Users can view chunks of own sessions'
    ) THEN
        CREATE POLICY "Users can view chunks of own sessions"
        ON chat_file_chunks FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_file_chunks.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_file_relations'
        AND policyname = 'Users can view relations of own sessions'
    ) THEN
        CREATE POLICY "Users can view relations of own sessions"
        ON chat_file_relations FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_file_relations.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_file_usages'
        AND policyname = 'Users can view file usages of own sessions'
    ) THEN
        CREATE POLICY "Users can view file usages of own sessions"
        ON chat_file_usages FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_file_usages.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'file_processing_jobs'
        AND policyname = 'Users can view processing jobs of own sessions'
    ) THEN
        CREATE POLICY "Users can view processing jobs of own sessions"
        ON file_processing_jobs FOR SELECT
        USING (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = file_processing_jobs.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;
END $$;

-- 6. Ensure storage bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-files', 'chat-files', true)
ON CONFLICT (id) DO NOTHING;
