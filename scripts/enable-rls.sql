-- Enable RLS on all tables
ALTER TABLE athletes ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sphere_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin_battles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipeline_jobs ENABLE ROW LEVEL SECURITY;

-- Athletes: Anyone can read ready athletes
CREATE POLICY "Allow public read-only access for ready athletes" 
ON athletes FOR SELECT 
USING (status = 'ready' OR is_seed = true);

-- Users: Users can read their own profiles
CREATE POLICY "Users can read own profile" 
ON users FOR SELECT 
USING (clerk_id = auth.uid()::text);

-- Conversations: Users can read their own conversations
CREATE POLICY "Users can read own conversations" 
ON conversations FOR SELECT 
USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

-- Messages: Users can read messages in their own conversations
CREATE POLICY "Users can read own messages" 
ON messages FOR SELECT 
USING (conversation_id IN (
    SELECT id FROM conversations WHERE user_id IN (
        SELECT id FROM users WHERE clerk_id = auth.uid()::text
    )
));

-- Sphere Posts: Anyone can read posts
CREATE POLICY "Allow public read access for sphere posts" 
ON sphere_posts FOR SELECT 
USING (true);

-- User Achievements: Users can read their own achievements
CREATE POLICY "Users can read own achievements" 
ON user_achievements FOR SELECT 
USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

-- Twin Battles: Anyone can read battles
CREATE POLICY "Allow public read access for twin battles" 
ON twin_battles FOR SELECT 
USING (true);

-- Pipeline Jobs: Users can read jobs related to athletes (simplified for now)
CREATE POLICY "Allow public read access for pipeline jobs" 
ON pipeline_jobs FOR SELECT 
USING (true);
