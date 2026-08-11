package withdrawal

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

func (r *Repository) Create(ctx context.Context, userID string, amount int64, bankName, accountNumber, accountHolder string) (*Withdrawal, error) {
	const q = `
		INSERT INTO withdrawals (user_id, amount, bank_name, account_number, account_holder)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, user_id, amount, bank_name, account_number, account_holder, status, created_at`

	wd := &Withdrawal{}
	err := r.pool.QueryRow(ctx, q, userID, amount, bankName, accountNumber, accountHolder).Scan(
		&wd.ID, &wd.UserID, &wd.Amount, &wd.BankName, &wd.AccountNumber, &wd.AccountHolder, &wd.Status, &wd.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return wd, nil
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
		SELECT id, user_id, amount, bank_name, account_number, account_holder, status, created_at
		FROM withdrawals
		WHERE user_id = $1
		ORDER BY created_at DESC
		LIMIT $2`

	rows, err := r.pool.Query(ctx, q, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var withdrawals []*Withdrawal
	for rows.Next() {
		wd := &Withdrawal{}
		if err := rows.Scan(&wd.ID, &wd.UserID, &wd.Amount, &wd.BankName, &wd.AccountNumber, &wd.AccountHolder, &wd.Status, &wd.CreatedAt); err != nil {
			return nil, err
		}
		withdrawals = append(withdrawals, wd)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return withdrawals, nil
}
