-- Add save_files table for storing game progress

CREATE TABLE IF NOT EXISTS save_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    slot_number INTEGER NOT NULL CHECK (slot_number IN (1, 2, 3)),
    kingdom_name VARCHAR(100) NOT NULL,
    current_level INTEGER DEFAULT 1,
    current_score INTEGER DEFAULT 0,
    last_played TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, slot_number)
);

CREATE INDEX IF NOT EXISTS idx_save_files_user_id ON save_files(user_id);




