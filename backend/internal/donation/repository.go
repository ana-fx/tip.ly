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

// UpdateStatus applies a payment status update from Midtrans. "paid" is
// treated as terminal (WHERE status <> 'paid'): Midtrans can and does retry
// or redeliver webhooks out of order, and without this guard a stale
// "pending"/"expire" notification arriving after the real "settlement" one
// would silently downgrade an already-paid donation — quietly shrinking the
// creator's withdrawable balance, which is derived live from status='paid'.
func (r *Repository) UpdateStatus(ctx context.Context, id, status string) error {
	const q = `UPDATE donations SET status = $1 WHERE id = $2 AND status <> 'paid'`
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
		WHERE recipient_user_id = $1 AND status = 'paid' AND deleted_at IS NULL`

	var total int64
	if err := r.pool.QueryRow(ctx, q, recipientUserID).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

// SumPaidSince totals paid donations for a recipient since the given time —
// used to compute progress toward a creator's donation goal. A zero
// time.Time counts all-time paid donations (no lower bound).
func (r *Repository) SumPaidSince(ctx context.Context, recipientUserID string, since time.Time) (int64, error) {
	const q = `
		SELECT COALESCE(SUM(amount), 0)
		FROM donations
		WHERE recipient_user_id = $1 AND status = 'paid' AND deleted_at IS NULL AND created_at >= $2`

	var total int64
	if err := r.pool.QueryRow(ctx, q, recipientUserID, since).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

func (r *Repository) ListByRecipient(ctx context.Context, recipientUserID string, limit int) ([]*Donation, error) {
	const q = `
		SELECT ` + donationColumns + `
		FROM donations
		WHERE recipient_user_id = $1 AND deleted_at IS NULL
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
		WHERE recipient_user_id = $1 AND status = 'paid' AND created_at > $2 AND deleted_at IS NULL
		ORDER BY created_at ASC
		LIMIT 20`

	rows, err := r.pool.Query(ctx, q, recipientUserID, since)
	if err != nil {
		return nil, err
	}
	return scanDonations(rows)
}

// MarkReplay flags a donation to be shown again on the OBS overlay, e.g. when
// the creator missed reading it live. Scoped to recipientUserID so a creator
// can only replay their own paid donations; ok reports whether a matching
// row was found and updated.
func (r *Repository) MarkReplay(ctx context.Context, id, recipientUserID string) (ok bool, err error) {
	const q = `
		UPDATE donations
		SET replay_requested_at = now()
		WHERE id = $1 AND recipient_user_id = $2 AND status = 'paid' AND deleted_at IS NULL`

	tag, err := r.pool.Exec(ctx, q, id, recipientUserID)
	if err != nil {
		return false, err
	}
	return tag.RowsAffected() > 0, nil
}

// ListReplaysSince returns donations whose replay was requested after the
// given time, oldest first — polled by the OBS overlay alongside
// ListPaidSince so a creator can re-trigger an alert they missed live.
func (r *Repository) ListReplaysSince(ctx context.Context, recipientUserID string, since time.Time) ([]*Donation, error) {
	const q = `
		SELECT ` + donationColumns + `
		FROM donations
		WHERE recipient_user_id = $1 AND replay_requested_at > $2 AND deleted_at IS NULL
		ORDER BY replay_requested_at ASC
		LIMIT 20`

	rows, err := r.pool.Query(ctx, q, recipientUserID, since)
	if err != nil {
		return nil, err
	}
	return scanDonations(rows)
}

// ListAllWithRecipient returns the most recent donations across every
// creator, for the admin panel's platform-wide donation list.
func (r *Repository) ListAllWithRecipient(ctx context.Context, limit int) ([]*WithRecipient, error) {
	const q = `
		SELECT d.id, d.recipient_user_id, d.donor_name, d.message, d.amount, d.status, d.created_at, u.username
		FROM donations d
		JOIN users u ON u.id = d.recipient_user_id
		WHERE d.deleted_at IS NULL
		ORDER BY d.created_at DESC
		LIMIT $1`

	rows, err := r.pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var donations []*WithRecipient
	for rows.Next() {
		d := &WithRecipient{}
		err := rows.Scan(&d.ID, &d.RecipientUserID, &d.DonorName, &d.Message, &d.Amount, &d.Status, &d.CreatedAt, &d.RecipientUsername)
		if err != nil {
			return nil, err
		}
		donations = append(donations, d)
	}
	return donations, rows.Err()
}

func (r *Repository) GetStats(ctx context.Context) (Stats, error) {
	const q = `
		SELECT
			COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0),
			COUNT(*) FILTER (WHERE status = 'paid'),
			COALESCE(SUM(amount) FILTER (WHERE status = 'paid' AND created_at >= date_trunc('day', now())), 0),
			COUNT(*) FILTER (WHERE status = 'paid' AND created_at >= date_trunc('day', now()))
		FROM donations
		WHERE deleted_at IS NULL`

	var s Stats
	err := r.pool.QueryRow(ctx, q).Scan(&s.TotalPaidAmount, &s.TotalPaidCount, &s.TodayPaidAmount, &s.TodayPaidCount)
	return s, err
}
