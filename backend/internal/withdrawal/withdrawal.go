package withdrawal

import "time"

type Withdrawal struct {
	ID            string
	UserID        string
	Amount        int64
	BankName      string
	AccountNumber string
	AccountHolder string
	Status        string
	CreatedAt     time.Time
}

// WithUser pairs a withdrawal with the requesting creator's username, for
// the admin panel's platform-wide withdrawal list.
type WithUser struct {
	Withdrawal
	Username string
}
