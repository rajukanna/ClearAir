-- ClearAir AI India - Initial Relational Database Schema (PostgreSQL / Supabase / SQLite compatible)
-- Designed with DPDP Act 2023 data minimization principles.

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    consent_dpdp BOOLEAN NOT NULL DEFAULT TRUE,
    consent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_users_email ON users(email);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    city_id VARCHAR(64) NOT NULL DEFAULT 'delhi',
    locality VARCHAR(120) NOT NULL DEFAULT '',
    household_size INTEGER NOT NULL DEFAULT 4,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    commute_method VARCHAR(64) NOT NULL DEFAULT 'metro',
    work_schedule VARCHAR(64) NOT NULL DEFAULT '9am-6pm',
    lifestyle_mode VARCHAR(32) NOT NULL DEFAULT 'mixed',
    lifestyle_role VARCHAR(32) NOT NULL DEFAULT 'office',
    monthly_budget_inr INTEGER NOT NULL DEFAULT 2000,
    sustainability_goals VARCHAR(255) NOT NULL DEFAULT 'Reduce exposure and commute emissions',
    priority VARCHAR(32) NOT NULL DEFAULT 'affordability'
);

CREATE TABLE IF NOT EXISTS saved_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_id VARCHAR(64) NOT NULL,
    label VARCHAR(80) NOT NULL,
    pincode VARCHAR(10) NOT NULL DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_saved_locations_user_id ON saved_locations(user_id);

CREATE TABLE IF NOT EXISTS routine_completions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date_ist VARCHAR(16) NOT NULL,
    item_key VARCHAR(80) NOT NULL,
    period VARCHAR(24) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_routine_user_date ON routine_completions(user_id, date_ist);

CREATE TABLE IF NOT EXISTS sustainability_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(64) NOT NULL,
    description VARCHAR(255) NOT NULL,
    quantity FLOAT NOT NULL,
    unit VARCHAR(24) NOT NULL,
    co2_avoided_kg FLOAT NOT NULL,
    date_ist VARCHAR(16) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_impact_user_date ON sustainability_actions(user_id, date_ist);

CREATE TABLE IF NOT EXISTS community_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    city_id VARCHAR(64) NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    author_name VARCHAR(100) NOT NULL,
    category VARCHAR(48) NOT NULL,
    title VARCHAR(180) NOT NULL,
    content TEXT NOT NULL,
    likes_count INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'published',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_community_posts_city_id ON community_posts(city_id);

CREATE TABLE IF NOT EXISTS community_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    reporter_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reason VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_community_reports_post_id ON community_reports(post_id);

CREATE TABLE IF NOT EXISTS alert_settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    aqi_threshold INTEGER NOT NULL DEFAULT 201,
    pm25_threshold FLOAT NOT NULL DEFAULT 90.0,
    notify_poor BOOLEAN NOT NULL DEFAULT TRUE,
    notify_very_poor BOOLEAN NOT NULL DEFAULT TRUE,
    notify_severe BOOLEAN NOT NULL DEFAULT TRUE,
    notify_seasonal BOOLEAN NOT NULL DEFAULT TRUE,
    notify_community BOOLEAN NOT NULL DEFAULT TRUE,
    browser_notifications_enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    city_id VARCHAR(64) NOT NULL,
    language VARCHAR(10) NOT NULL,
    role VARCHAR(16) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_chat_messages_user_id ON chat_messages(user_id);
