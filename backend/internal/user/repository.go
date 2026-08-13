package user

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrNotFound      = errors.New("user not found")
	ErrAlreadyExists = errors.New("username or email already in use")
)

const userColumns = "id, username, display_name, email, password_hash, avatar_url, overlay_token, is_admin, suspended, goal_amount, goal_label, goal_started_at, alert_position, created_at, updated_at"

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

// scanUser reads a userColumns-shaped row, mapping "no rows" to ErrNotFound
// so every lookup method below can share the same error handling.
func scanUser(row pgx.Row) (*User, error) {
	u := &User{}
	err := row.Scan(&u.ID, &u.Username, &u.DisplayName, &u.Email, &u.PasswordHash, &u.AvatarURL, &u.OverlayToken, &u.IsAdmin, &u.Suspended, &u.GoalAmount, &u.GoalLabel, &u.GoalStartedAt, &u.AlertPosition, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return u, nil
}

func (r *Repository) Create(ctx context.Context, username, displayName, email, passwordHash string) (*User, error) {
	const q = `
		INSERT INTO users (username, display_name, email, password_hash)
		VALUES ($1, $2, $3, $4)
		RETURNING ` + userColumns

	u, err := scanUser(r.pool.QueryRow(ctx, q, username, displayName, email, passwordHash))
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrAlreadyExists
		}
		return nil, err
	}
	return u, nil
}

func (r *Repository) FindByID(ctx context.Context, id string) (*User, error) {
	const q = `SELECT ` + userColumns + ` FROM users WHERE id = $1`
	return scanUser(r.pool.QueryRow(ctx, q, id))
}

func (r *Repository) FindByEmail(ctx context.Context, email string) (*User, error) {
	const q = `SELECT ` + userColumns + ` FROM users WHERE email = $1`
	return scanUser(r.pool.QueryRow(ctx, q, email))
}

func (r *Repository) FindByUsername(ctx context.Context, username string) (*User, error) {
	const q = `SELECT ` + userColumns + ` FROM users WHERE username = $1`
	return scanUser(r.pool.QueryRow(ctx, q, username))
}

func (r *Repository) FindByOverlayToken(ctx context.Context, token string) (*User, error) {
	const q = `SELECT ` + userColumns + ` FROM users WHERE overlay_token = $1`
	return scanUser(r.pool.QueryRow(ctx, q, token))
}

func (r *Repository) UpdateAvatar(ctx context.Context, id, avatarURL string) error {
	const q = `UPDATE users SET avatar_url = $1, updated_at = now() WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, avatarURL, id)
	return err
}

// ListAll returns creators for the admin panel, most recently registered first.
func (r *Repository) ListAll(ctx context.Context, limit int) ([]*User, error) {
	const q = `SELECT ` + userColumns + ` FROM users ORDER BY created_at DESC LIMIT $1`

	rows, err := r.pool.Query(ctx, q, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []*User
	for rows.Next() {
		u, err := scanUser(rows)
		if err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, rows.Err()
}

func (r *Repository) Count(ctx context.Context) (int, error) {
	var count int
	err := r.pool.QueryRow(ctx, `SELECT count(*) FROM users`).Scan(&count)
	return count, err
}

func (r *Repository) SetSuspended(ctx context.Context, id string, suspended bool) error {
	const q = `UPDATE users SET suspended = $1, updated_at = now() WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, suspended, id)
	return err
}

// SetGoal updates a creator's donation milestone target. When reset is true,
// goal_started_at is bumped to now so progress starts counting from zero
// again; otherwise the existing start time (and accumulated progress) is
// kept even if the target amount or label changes.
func (r *Repository) SetGoal(ctx context.Context, id string, amount int64, label string, reset bool) error {
	q := `UPDATE users SET goal_amount = $1, goal_label = $2, updated_at = now()`
	args := []any{amount, label}
	if reset {
		q += `, goal_started_at = now()`
	}
	q += ` WHERE id = $3`
	args = append(args, id)

	_, err := r.pool.Exec(ctx, q, args...)
	return err
}

var validAlertPositions = map[string]bool{
	"top-left": true, "top-right": true, "bottom-left": true, "bottom-right": true, "center": true,
}

// SetAlertPosition updates where the donation alert appears on the OBS
// overlay. Corner placements exist so the alert doesn't cover gameplay the
// way a dead-center popup would.
func (r *Repository) SetAlertPosition(ctx context.Context, id, position string) error {
	if !validAlertPositions[position] {
		return errors.New("invalid alert position")
	}
	const q = `UPDATE users SET alert_position = $1, updated_at = now() WHERE id = $2`
	_, err := r.pool.Exec(ctx, q, position, id)
	return err
}
