package verification

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrNotFound = errors.New("verification not found")

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) Create(ctx context.Context, email, token string, expiresAt time.Time) (*Verification, error) {
	const q = `
		INSERT INTO email_verifications (email, token, expires_at)
		VALUES ($1, $2, $3)
		RETURNING id, email, token, expires_at, used_at, created_at`

	v := &Verification{}
	err := r.pool.QueryRow(ctx, q, email, token, expiresAt).Scan(
		&v.ID, &v.Email, &v.Token, &v.ExpiresAt, &v.UsedAt, &v.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return v, nil
}

func (r *Repository) FindByToken(ctx context.Context, token string) (*Verification, error) {
	const q = `
		SELECT id, email, token, expires_at, used_at, created_at
		FROM email_verifications WHERE token = $1`

	v := &Verification{}
	err := r.pool.QueryRow(ctx, q, token).Scan(
		&v.ID, &v.Email, &v.Token, &v.ExpiresAt, &v.UsedAt, &v.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return v, nil
}

func (r *Repository) MarkUsed(ctx context.Context, id string) error {
	const q = `UPDATE email_verifications SET used_at = now() WHERE id = $1`
	_, err := r.pool.Exec(ctx, q, id)
	return err
}
