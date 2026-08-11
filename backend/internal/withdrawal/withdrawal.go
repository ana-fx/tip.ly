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
