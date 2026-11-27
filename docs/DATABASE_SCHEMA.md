# Database Schema & DPDP Act 2023 Compliance

The relational schema is defined in SQLAlchemy (`backend/app/models/models.py`) and as an explicit SQL migration in `backend/migrations/001_initial_schema.sql`. It runs on SQLite for local development and PostgreSQL / Supabase in production via `DATABASE_URL`.

## Core Tables & Indexes
- `users` (`ix_users_email`): Account identity, bcrypt password hash, `consent_dpdp`, consent timestamp.
- `user_preferences`: Minimal personalization context (city, locality, household size, language, commute, budget in ₹, priority).
- `saved_locations` (`ix_saved_locations_user_id`): Family and travel Indian cities with optional 6-digit PIN.
- `routine_completions` (`ix_routine_user_date`): Daily routine checkboxes keyed by `date_ist` (`YYYY-MM-DD`).
- `sustainability_actions` (`ix_impact_user_date`): Logged eco-actions and computed `co2_avoided_kg`.
- `community_posts` (`ix_community_posts_city_id`) & `community_reports` (`ix_community_reports_post_id`): City community posts and moderation reports.
- `alert_settings`: Per-user custom AQI and PM2.5 alert thresholds.
- `chat_messages` (`ix_chat_messages_user_id`): Brief query/summary log for signed-in users.

## DPDP Act 2023 Alignment
- **Purpose limitation & data minimization**: Only essential environmental preferences are collected; no medical records or precise home GPS coordinates are persisted.
- **Explicit consent**: Registration requires `consent_dpdp = true`.
- **Right to access & erasure**: `GET /api/v1/auth/privacy/export` exports personal records in JSON, and `DELETE /api/v1/auth/privacy/account` cascades permanent deletion.
