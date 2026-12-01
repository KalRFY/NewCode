-- Add chat mode support for existing chatbot databases.
-- Run this once in Supabase SQL Editor if chat_sessions already exists.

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
