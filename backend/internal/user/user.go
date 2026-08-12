package user

import "time"

type User struct {
	ID           string
	Username     string
	DisplayName  string
	Email        string
	PasswordHash string
	AvatarURL    string
	OverlayToken string
	CreatedAt    time.Time
	UpdatedAt    time.Time
}
