-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    email TEXT,
    name TEXT,
    avatar_url TEXT,
    tier TEXT DEFAULT 'free',
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    messages_used_today INT DEFAULT 0,
    messages_reset_at TIMESTAMPTZ,
    xp INT DEFAULT 0,
    level INT DEFAULT 1,
    streak_days INT DEFAULT 0,
    last_active_date DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create athletes table
CREATE TABLE IF NOT EXISTS athletes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    sport TEXT,
    nationality TEXT,
    era TEXT,
    accent_color TEXT DEFAULT '#0EA5E9',
    tagline TEXT,
    twin_voice_desc TEXT,
    mentor_focus TEXT,
    tags TEXT[],
    persona_json JSONB,
    data_quality_score INT DEFAULT 0,
    total_chunks INT DEFAULT 0,
    is_official BOOLEAN DEFAULT false,
    is_seed BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'building',
    image_url TEXT,
    search_count INT DEFAULT 0,
    last_ingested_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    athlete_id UUID REFERENCES athletes(id) ON DELETE CASCADE,
    mode TEXT DEFAULT 'chat',
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    tokens_used INT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create sphere_posts table
CREATE TABLE IF NOT EXISTS sphere_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    athlete_id UUID REFERENCES athletes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    post_type TEXT DEFAULT 'discussion',
    upvotes INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create user_achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    badge_id TEXT NOT NULL,
    badge_name TEXT NOT NULL,
    badge_description TEXT NOT NULL,
    athlete_id UUID REFERENCES athletes(id) ON DELETE SET NULL,
    earned_at TIMESTAMPTZ DEFAULT now()
);

-- Create twin_battles table
CREATE TABLE IF NOT EXISTS twin_battles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    athlete1_id UUID REFERENCES athletes(id) ON DELETE CASCADE,
    athlete2_id UUID REFERENCES athletes(id) ON DELETE CASCADE,
    topic TEXT,
    athlete1_response TEXT,
    athlete2_response TEXT,
    votes_athlete1 INT DEFAULT 0,
    votes_athlete2 INT DEFAULT 0,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create pipeline_jobs table
CREATE TABLE IF NOT EXISTS pipeline_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    athlete_id UUID REFERENCES athletes(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'queued',
    current_stage TEXT,
    progress_pct INT DEFAULT 0,
    chunks_added INT DEFAULT 0,
    sources_found TEXT[],
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_athletes_slug ON athletes(slug);
CREATE INDEX IF NOT EXISTS idx_athletes_status ON athletes(status);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_sphere_posts_athlete_id ON sphere_posts(athlete_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_jobs_athlete_id ON pipeline_jobs(athlete_id);

-- Enable Realtime
-- Note: This requires running SQL in the Supabase dashboard or using a specific extension function.
-- For now, we'll assume the user will enable it or we'll try to provide instructions.
-- ALTER PUBLICATION supabase_realtime ADD TABLE twin_battles, sphere_posts, pipeline_jobs;
