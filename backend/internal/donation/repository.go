package donation

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) Create(ctx context.Context, recipientUserID, donorName, message string, amount int64) (*Donation, error) {
	const q = `
		INSERT INTO donations (recipient_user_id, donor_name, message, amount)
		VALUES ($1, $2, $3, $4)
		RETURNING id, recipient_user_id, donor_name, message, amount, status, created_at`

	d := &Donation{}
	err := r.pool.QueryRow(ctx, q, recipientUserID, donorName, message, amount).Scan(
		&d.ID, &d.RecipientUserID, &d.DonorName, &d.Message, &d.Amount, &d.Status, &d.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return d, nil
}

func (r *Repository) UpdateStatus(ctx context.Context, id, status string) error {
	const q = `UPDATE donations SET status = $1 WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, status, id)
	return err
}

func (r *Repository) FindByID(ctx context.Context, id string) (*Donation, error) {
	const q = `
		SELECT id, recipient_user_id, donor_name, message, amount, status, created_at
		FROM donations WHERE id = $1`

	d := &Donation{}
	err := r.pool.QueryRow(ctx, q, id).Scan(
		&d.ID, &d.RecipientUserID, &d.DonorName, &d.Message, &d.Amount, &d.Status, &d.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return d, nil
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
		SELECT id, recipient_user_id, donor_name, message, amount, status, created_at
		FROM donations
		WHERE recipient_user_id = $1
		ORDER BY created_at DESC
		LIMIT $2`

	rows, err := r.pool.Query(ctx, q, recipientUserID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var donations []*Donation
	for rows.Next() {
		d := &Donation{}
		if err := rows.Scan(&d.ID, &d.RecipientUserID, &d.DonorName, &d.Message, &d.Amount, &d.Status, &d.CreatedAt); err != nil {
			return nil, err
		}
		donations = append(donations, d)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return donations, nil
}
