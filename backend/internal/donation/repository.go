package donation

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const donationColumns = "id, recipient_user_id, donor_name, message, amount, status, created_at"

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func scanDonation(row pgx.Row) (*Donation, error) {
	d := &Donation{}
	err := row.Scan(&d.ID, &d.RecipientUserID, &d.DonorName, &d.Message, &d.Amount, &d.Status, &d.CreatedAt)
	if err != nil {
		return nil, err
	}
	return d, nil
}

func scanDonations(rows pgx.Rows) ([]*Donation, error) {
	defer rows.Close()

	var donations []*Donation
	for rows.Next() {
		d, err := scanDonation(rows)
		if err != nil {
			return nil, err
		}
		donations = append(donations, d)
	}
	return donations, rows.Err()
}

func (r *Repository) Create(ctx context.Context, recipientUserID, donorName, message string, amount int64) (*Donation, error) {
	const q = `
		INSERT INTO donations (recipient_user_id, donor_name, message, amount)
		VALUES ($1, $2, $3, $4)
		RETURNING ` + donationColumns

	return scanDonation(r.pool.QueryRow(ctx, q, recipientUserID, donorName, message, amount))
}

func (r *Repository) UpdateStatus(ctx context.Context, id, status string) error {
	const q = `UPDATE donations SET status = $1 WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, status, id)
	return err
}

func (r *Repository) FindByID(ctx context.Context, id string) (*Donation, error) {
	const q = `SELECT ` + donationColumns + ` FROM donations WHERE id = $1`
	return scanDonation(r.pool.QueryRow(ctx, q, id))
}

func (r *Repository) SumPaidByRecipient(ctx context.Context, recipientUserID string) (int64, error) {
	const q = `
		SELECT COALESCE(SUM(amount), 0)
		FROM donations
		WHERE recipient_user_id = $1 AND status = 'paid'`

	var total int64
	if err := r.pool.QueryRow(ctx, q, recipientUserID).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

func (r *Repository) ListByRecipient(ctx context.Context, recipientUserID string, limit int) ([]*Donation, error) {
	const q = `
		SELECT ` + donationColumns + `
		FROM donations
		WHERE recipient_user_id = $1
		ORDER BY created_at DESC
		LIMIT $2`

	rows, err := r.pool.Query(ctx, q, recipientUserID, limit)
	if err != nil {
		return nil, err
	}
	return scanDonations(rows)
}

// ListPaidSince returns paid donations for a recipient created after the
// given time, oldest first — used by the OBS overlay to poll for new alerts
// without re-showing ones it has already displayed.
func (r *Repository) ListPaidSince(ctx context.Context, recipientUserID string, since time.Time) ([]*Donation, error) {
	const q = `
		SELECT ` + donationColumns + `
		FROM donations
		WHERE recipient_user_id = $1 AND status = 'paid' AND created_at > $2
		ORDER BY created_at ASC
		LIMIT 20`

	rows, err := r.pool.Query(ctx, q, recipientUserID, since)
	if err != nil {
		return nil, err
	}
	return scanDonations(rows)
}
