package donation

import "time"

type Donation struct {
	ID              string
	RecipientUserID string
	DonorName       string
	Message         string
	Amount          int64
	Status          string
	CreatedAt       time.Time
}
