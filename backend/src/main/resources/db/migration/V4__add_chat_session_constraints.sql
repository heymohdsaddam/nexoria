CREATE TABLE IF NOT EXISTS chat_sessions (
    id UUID NOT NULL,
    user_id UUID NOT NULL,
    repository_id UUID NOT NULL,
    title VARCHAR(200) NOT NULL,
    created_at TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_chat_sessions PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID NOT NULL,
    session_id UUID NOT NULL,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    citations TEXT,
    created_at TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_chat_messages PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_repository
    ON chat_sessions (user_id, repository_id);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session
    ON chat_messages (session_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_chat_messages_session'
          AND table_name = 'chat_messages'
    ) AND NOT EXISTS (
        SELECT 1
        FROM chat_messages m
        LEFT JOIN chat_sessions s ON s.id = m.session_id
        WHERE s.id IS NULL
    ) THEN
        ALTER TABLE chat_messages
            ADD CONSTRAINT fk_chat_messages_session
            FOREIGN KEY (session_id)
            REFERENCES chat_sessions(id);
    END IF;
END $$;
