package withdrawal

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const withdrawalColumns = "id, user_id, amount, bank_name, account_number, account_holder, status, created_at"

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func scanWithdrawal(row pgx.Row) (*Withdrawal, error) {
	wd := &Withdrawal{}
	err := row.Scan(&wd.ID, &wd.UserID, &wd.Amount, &wd.BankName, &wd.AccountNumber, &wd.AccountHolder, &wd.Status, &wd.CreatedAt)
	if err != nil {
		return nil, err
	}
	return wd, nil
}

func scanWithdrawals(rows pgx.Rows) ([]*Withdrawal, error) {
	defer rows.Close()

	var withdrawals []*Withdrawal
	for rows.Next() {
		wd, err := scanWithdrawal(rows)
		if err != nil {
			return nil, err
		}
		withdrawals = append(withdrawals, wd)
	}
	return withdrawals, rows.Err()
}

func (r *Repository) Create(ctx context.Context, userID string, amount int64, bankName, accountNumber, accountHolder string) (*Withdrawal, error) {
	const q = `
		INSERT INTO withdrawals (user_id, amount, bank_name, account_number, account_holder)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING ` + withdrawalColumns

	return scanWithdrawal(r.pool.QueryRow(ctx, q, userID, amount, bankName, accountNumber, accountHolder))
}

// SumPendingByUser menghitung total penarikan yang belum "rejected" — dipakai
// untuk mengurangi saldo yang tersedia supaya user tidak bisa menarik dana
// yang sama dua kali sebelum permintaan sebelumnya selesai diproses.
func (r *Repository) SumPendingByUser(ctx context.Context, userID string) (int64, error) {
	const q = `
		SELECT COALESCE(SUM(amount), 0)
		FROM withdrawals
		WHERE user_id = $1 AND status != 'rejected'`

	var total int64
	if err := r.pool.QueryRow(ctx, q, userID).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

func (r *Repository) ListByUser(ctx context.Context, userID string, limit int) ([]*Withdrawal, error) {
	const q = `
		SELECT ` + withdrawalColumns + `
		FROM withdrawals
		WHERE user_id = $1
		ORDER BY created_at DESC
		LIMIT $2`

	rows, err := r.pool.Query(ctx, q, userID, limit)
	if err != nil {
		return nil, err
	}
	return scanWithdrawals(rows)
}

// ListAllWithUser returns the most recent withdrawal requests across every
// creator, for the admin panel.
func (r *Repository) ListAllWithUser(ctx context.Context, limit int) ([]*WithUser, error) {
	const q = `
		SELECT w.id, w.user_id, w.amount, w.bank_name, w.account_number, w.account_holder, w.status, w.created_at, u.username
		FROM withdrawals w
		JOIN users u ON u.id = w.user_id
		ORDER BY w.created_at DESC
		LIMIT $1`

	rows, err := r.pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var withdrawals []*WithUser
	for rows.Next() {
		wd := &WithUser{}
		err := rows.Scan(&wd.ID, &wd.UserID, &wd.Amount, &wd.BankName, &wd.AccountNumber, &wd.AccountHolder, &wd.Status, &wd.CreatedAt, &wd.Username)
		if err != nil {
			return nil, err
		}
		withdrawals = append(withdrawals, wd)
	}
	return withdrawals, rows.Err()
}

func (r *Repository) UpdateStatus(ctx context.Context, id, status string) error {
	const q = `UPDATE withdrawals SET status = $1 WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, status, id)
	return err
}

func (r *Repository) CountByStatus(ctx context.Context, status string) (int, error) {
	var count int
	err := r.pool.QueryRow(ctx, `SELECT count(*) FROM withdrawals WHERE status = $1`, status).Scan(&count)
	return count, err
}
