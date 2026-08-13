package user

import "time"

type User struct {
	ID            string
	Username      string
	DisplayName   string
	Email         string
	PasswordHash  string
	AvatarURL     string
	OverlayToken  string
	IsAdmin       bool
	Suspended     bool
	GoalAmount    int64
	GoalLabel     string
	GoalStartedAt *time.Time
	AlertPosition string
	CreatedAt     time.Time
	UpdatedAt     time.Time
}
