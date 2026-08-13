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

// WithRecipient pairs a donation with its creator's username, for admin views
// that list donations across every creator on the platform.
type WithRecipient struct {
	Donation
	RecipientUsername string
}

// Stats summarizes donation activity across the platform for the admin overview.
type Stats struct {
	TotalPaidAmount int64
	TotalPaidCount  int
	TodayPaidAmount int64
	TodayPaidCount  int
}
