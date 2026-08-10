package verification

import "time"

type Verification struct {
	ID        string
	Email     string
	Token     string
	ExpiresAt time.Time
	UsedAt    *time.Time
	CreatedAt time.Time
}

func (v *Verification) Valid() bool {
	return v.UsedAt == nil && time.Now().Before(v.ExpiresAt)
}
