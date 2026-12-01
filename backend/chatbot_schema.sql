-- ============================================================================
-- SUPABASE DATABASE SCHEMA EXTENSION: CHATBOT HISTORY
-- Run this in your Supabase SQL Editor to add Chatbot capabilities
-- ============================================================================
-- IDEMPOTENT: Aman dijalankan ulang. Semua CREATE menggunakan IF NOT EXISTS.

-- 1. TABEL: CHAT SESSIONS
-- Menyimpan daftar obrolan per pengguna
CREATE TABLE IF NOT EXISTS chat_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'New Chat',
    provider TEXT DEFAULT 'openai',
    mode TEXT NOT NULL DEFAULT 'general',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Migration aman untuk database yang sudah punya tabel chat_sessions lama
ALTER TABLE chat_sessions
ADD COLUMN IF NOT EXISTS mode TEXT NOT NULL DEFAULT 'general';

UPDATE chat_sessions
SET mode = 'general'
WHERE mode IS NULL OR mode NOT IN ('general', 'ta');

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chat_sessions_mode_check'
    ) THEN
        ALTER TABLE chat_sessions
        ADD CONSTRAINT chat_sessions_mode_check
        CHECK (mode IN ('general', 'ta'));
    END IF;
END $$;

-- Mengaktifkan RLS untuk keamanan
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

-- Kebijakan: Pengguna hanya bisa melihat sesi obrolannya sendiri
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_sessions'
        AND policyname = 'Users can view own chat sessions'
    ) THEN
        CREATE POLICY "Users can view own chat sessions"
            ON chat_sessions FOR SELECT
            USING ( auth.uid() = user_id );
    END IF;
END $$;

-- Kebijakan: Pengguna bisa membuat sesi obrolan baru
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_sessions'
        AND policyname = 'Users can insert own chat sessions'
    ) THEN
        CREATE POLICY "Users can insert own chat sessions"
            ON chat_sessions FOR INSERT
            WITH CHECK ( auth.uid() = user_id );
    END IF;
END $$;

-- Kebijakan: Pengguna bisa mengupdate sesi obrolan sendiri (misal: mengubah judul)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_sessions'
        AND policyname = 'Users can update own chat sessions'
    ) THEN
        CREATE POLICY "Users can update own chat sessions"
            ON chat_sessions FOR UPDATE
            USING ( auth.uid() = user_id );
    END IF;
END $$;

-- Kebijakan: Pengguna bisa menghapus sesi obrolannya
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_sessions'
        AND policyname = 'Users can delete own chat sessions'
    ) THEN
        CREATE POLICY "Users can delete own chat sessions"
            ON chat_sessions FOR DELETE
            USING ( auth.uid() = user_id );
    END IF;
END $$;


-- ============================================================================
-- 2. TABEL: CHAT MESSAGES
-- Menyimpan pesan (user/assistant) di dalam sebuah sesi obrolan
-- ============================================================================
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::TEXT, NOW()) NOT NULL
);

-- Mengaktifkan RLS
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Kebijakan: Pengguna hanya bisa melihat pesan jika mereka adalah pemilik sesi obrolan tersebut
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_messages'
        AND policyname = 'Users can view messages of their own sessions'
    ) THEN
        CREATE POLICY "Users can view messages of their own sessions"
            ON chat_messages FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM chat_sessions 
                    WHERE chat_sessions.id = chat_messages.session_id 
                    AND chat_sessions.user_id = auth.uid()
                )
            );
    END IF;
END $$;

-- Kebijakan: Pengguna bisa menambahkan pesan ke sesi obrolan milik mereka
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_messages'
        AND policyname = 'Users can insert messages to their own sessions'
    ) THEN
        CREATE POLICY "Users can insert messages to their own sessions"
            ON chat_messages FOR INSERT
            WITH CHECK (
                EXISTS (
                    SELECT 1 FROM chat_sessions 
                    WHERE chat_sessions.id = chat_messages.session_id 
                    AND chat_sessions.user_id = auth.uid()
                )
            );
    END IF;
END $$;

-- Kebijakan: Pengguna bisa menghapus pesan dari sesi obrolan milik mereka
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_messages'
        AND policyname = 'Users can delete messages of their own sessions'
    ) THEN
        CREATE POLICY "Users can delete messages of their own sessions"
            ON chat_messages FOR DELETE
            USING (
                EXISTS (
                    SELECT 1 FROM chat_sessions 
                    WHERE chat_sessions.id = chat_messages.session_id 
                    AND chat_sessions.user_id = auth.uid()
                )
            );
    END IF;
END $$;

-- ============================================================================
-- 3. TABEL: CHAT ATTACHMENTS
-- Menyimpan metadata file yang diupload ke Supabase Storage
-- ============================================================================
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

-- Mengaktifkan RLS
ALTER TABLE chat_attachments ENABLE ROW LEVEL SECURITY;

-- Kebijakan: Pengguna bisa melihat attachments miliknya
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_attachments'
        AND policyname = 'Users can view own attachments'
    ) THEN
        CREATE POLICY "Users can view own attachments" ON chat_attachments FOR SELECT
            USING (EXISTS (
                SELECT 1 FROM chat_sessions 
                WHERE chat_sessions.id = chat_attachments.session_id 
                AND chat_sessions.user_id = auth.uid()
            ));
    END IF;
END $$;

-- Kebijakan: Pengguna bisa menambah attachments
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename = 'chat_attachments'
        AND policyname = 'Users can insert own attachments'
    ) THEN
        CREATE POLICY "Users can insert own attachments" ON chat_attachments FOR INSERT
            WITH CHECK (EXISTS (
                SELECT 1 FROM chat_sessions 
                WHERE chat_sessions.id = chat_attachments.session_id 
                AND chat_sessions.user_id = auth.uid()
            ));
    END IF;
END $$;

-- ============================================================================
-- 4. STORAGE BUCKET: CHAT-FILES
-- Membuat bucket untuk menyimpan lampiran file secara publik
-- ============================================================================

-- Buat bucket (jika belum ada)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('chat-files', 'chat-files', true)
ON CONFLICT (id) DO NOTHING;

-- Kebijakan: Siapapun bisa membaca file gambar/dokumen dari bucket ini (untuk dirender di UI)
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
        USING ( bucket_id = 'chat-files' );
    END IF;
END $$;

-- Kebijakan: Pengguna yang sudah login (Authenticated) bisa mengunggah file
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'storage'
        AND tablename = 'objects'
        AND policyname = 'Authenticated users can upload files'
    ) THEN
        CREATE POLICY "Authenticated users can upload files" 
        ON storage.objects FOR INSERT 
        WITH CHECK ( bucket_id = 'chat-files' AND auth.role() = 'authenticated' );
    END IF;
END $$;
