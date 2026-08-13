CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    donor_name TEXT NOT NULL DEFAULT 'Anonim',
    message TEXT NOT NULL DEFAULT '',
    amount BIGINT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    deleted_at TIMESTAMPTZ,
    replay_requested_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_donations_recipient ON donations (recipient_user_id, created_at DESC);
