-- الصقه في Supabase > SQL Editor ثم Run (مرة واحدة)
CREATE TABLE IF NOT EXISTS App_State (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    rev BIGINT NOT NULL DEFAULT 0,
    data JSONB,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO App_State (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
-- يمنع قراءة الجدول عبر واجهة Supabase العامة
ALTER TABLE App_State ENABLE ROW LEVEL SECURITY;
