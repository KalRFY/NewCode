-- ============================================================================
-- ROOM KNOWLEDGE SYSTEM: FILE-AWARE CHATBOT RAG V1
-- Run this in Supabase SQL Editor after chatbot_schema.sql.
-- ============================================================================

-- 0. Prerequisites for databases that already have chat_sessions/chat_messages
-- but do not have chat_attachments yet.
CREATE TABLE IF NOT EXISTS chat_attachments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_id UUID REFERENCES chat_messages(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW())
);

ALTER TABLE chat_attachments ENABLE ROW LEVEL SECURITY;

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
        AND tablename = 'chat_attachments'
        AND policyname = 'Users can insert own attachments'
    ) THEN
        CREATE POLICY "Users can insert own attachments"
        ON chat_attachments FOR INSERT
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_attachments.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-files', 'chat-files', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage'
        AND tablename = 'objects'
        AND policyname = 'Public Access'
    ) THEN
        CREATE POLICY "Public Access"
        ON storage.objects FOR SELECT
        USING (bucket_id = 'chat-files');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage'
        AND tablename = 'objects'
        AND policyname = 'Authenticated users can upload files'
    ) THEN
        CREATE POLICY "Authenticated users can upload files"
        ON storage.objects FOR INSERT
        WITH CHECK (bucket_id = 'chat-files' AND auth.role() = 'authenticated');
    END IF;
END $$;

-- 1. Extend chat attachments as room file metadata
ALTER TABLE chat_attachments
ADD COLUMN IF NOT EXISTS file_role TEXT NOT NULL DEFAULT 'Other',
ADD COLUMN IF NOT EXISTS processing_status TEXT NOT NULL DEFAULT 'uploaded',
ADD COLUMN IF NOT EXISTS processing_error TEXT,
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS extracted_at TIMESTAMP WITH TIME ZONE;

UPDATE chat_attachments
SET file_role = 'Other'
WHERE file_role IS NULL OR file_role NOT IN ('Requirement', 'Test Case', 'Evidence', 'Defect', 'Report', 'Other');

UPDATE chat_attachments
SET processing_status = 'ready'
WHERE processing_status IS NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chat_attachments_file_role_check'
    ) THEN
        ALTER TABLE chat_attachments
        ADD CONSTRAINT chat_attachments_file_role_check
        CHECK (file_role IN ('Requirement', 'Test Case', 'Evidence', 'Defect', 'Report', 'Other'));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chat_attachments_processing_status_check'
    ) THEN
        ALTER TABLE chat_attachments
        ADD CONSTRAINT chat_attachments_processing_status_check
        CHECK (processing_status IN ('uploaded', 'extracting', 'chunking', 'ready', 'failed'));
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_chat_attachments_session_id
ON chat_attachments(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_attachments_file_role
ON chat_attachments(file_role);

CREATE INDEX IF NOT EXISTS idx_chat_attachments_processing_status
ON chat_attachments(processing_status);

-- 2. File chunks for retrieval
CREATE TABLE IF NOT EXISTS chat_file_chunks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    attachment_id UUID NOT NULL REFERENCES chat_attachments(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    page_or_sheet TEXT,
    content TEXT NOT NULL,
    token_estimate INTEGER DEFAULT 0,
    embedding JSONB,
    search_vector TSVECTOR GENERATED ALWAYS AS (to_tsvector('simple', COALESCE(content, ''))) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    UNIQUE(attachment_id, chunk_index)
);

ALTER TABLE chat_file_chunks ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_session_id
ON chat_file_chunks(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_attachment_id
ON chat_file_chunks(attachment_id);

CREATE INDEX IF NOT EXISTS idx_chat_file_chunks_search_vector
ON chat_file_chunks USING GIN(search_vector);

DO $$
BEGIN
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
END $$;

-- 3. Manual and suggested file relations
CREATE TABLE IF NOT EXISTS chat_file_relations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    source_attachment_id UUID NOT NULL REFERENCES chat_attachments(id) ON DELETE CASCADE,
    target_attachment_id UUID NOT NULL REFERENCES chat_attachments(id) ON DELETE CASCADE,
    relation_type TEXT NOT NULL DEFAULT 'related',
    confidence NUMERIC(4, 3),
    created_by TEXT NOT NULL DEFAULT 'manual',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL,
    CHECK (source_attachment_id <> target_attachment_id)
);

ALTER TABLE chat_file_relations ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_chat_file_relations_session_id
ON chat_file_relations(session_id);

DO $$
BEGIN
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
        AND tablename = 'chat_file_relations'
        AND policyname = 'Users can insert relations to own sessions'
    ) THEN
        CREATE POLICY "Users can insert relations to own sessions"
        ON chat_file_relations FOR INSERT
        WITH CHECK (
            EXISTS (
                SELECT 1 FROM chat_sessions
                WHERE chat_sessions.id = chat_file_relations.session_id
                AND chat_sessions.user_id = auth.uid()
            )
        );
    END IF;
END $$;

-- 4. Retrieval usage audit
CREATE TABLE IF NOT EXISTS chat_file_usages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    attachment_id UUID REFERENCES chat_attachments(id) ON DELETE SET NULL,
    chunk_id UUID REFERENCES chat_file_chunks(id) ON DELETE SET NULL,
    user_message_preview TEXT,
    response_preview TEXT,
    model TEXT,
    rank INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

ALTER TABLE chat_file_usages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_chat_file_usages_session_id
ON chat_file_usages(session_id);

DO $$
BEGIN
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
END $$;

-- 5. Processing jobs
CREATE TABLE IF NOT EXISTS file_processing_jobs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    attachment_id UUID NOT NULL REFERENCES chat_attachments(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'uploaded'
        CHECK (status IN ('uploaded', 'extracting', 'chunking', 'ready', 'failed')),
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE,
    finished_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

ALTER TABLE file_processing_jobs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_file_processing_jobs_session_id
ON file_processing_jobs(session_id);

CREATE INDEX IF NOT EXISTS idx_file_processing_jobs_status
ON file_processing_jobs(status);

DO $$
BEGIN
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
