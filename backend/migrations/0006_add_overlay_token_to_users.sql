ALTER TABLE users ADD COLUMN overlay_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex');
