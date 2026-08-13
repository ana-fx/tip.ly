package handler

import (
	"context"
	"net/http"
	"strings"
	"time"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/user"
)

const maxGoalAmount = 1_000_000_000 // Rp 1 miliar, batas wajar untuk target donasi.

type goalFields struct {
	GoalAmount   int64  `json:"goalAmount"`
	GoalLabel    string `json:"goalLabel"`
	GoalProgress int64  `json:"goalProgress"`
}

// computeGoal fills in the current progress toward a creator's donation
// milestone. A goal with amount 0 means the creator hasn't set one, so
// callers (public profile, /api/me, overlay) can treat GoalAmount == 0 as
// "no goal to show".
func computeGoal(ctx context.Context, donations *donation.Repository, u *user.User) (goalFields, error) {
	if u.GoalAmount <= 0 {
		return goalFields{}, nil
	}

	since := time.Time{}
	if u.GoalStartedAt != nil {
		since = *u.GoalStartedAt
	}

	progress, err := donations.SumPaidSince(ctx, u.ID, since)
	if err != nil {
		return goalFields{}, err
	}

	return goalFields{GoalAmount: u.GoalAmount, GoalLabel: u.GoalLabel, GoalProgress: progress}, nil
}

type GoalHandler struct {
	users *user.Repository
}

func NewGoalHandler(users *user.Repository) *GoalHandler {
	return &GoalHandler{users: users}
}

type updateGoalRequest struct {
	Amount int64  `json:"amount"`
	Label  string `json:"label"`
	Reset  bool   `json:"reset"`
}

// Update lets a creator set or edit their donation milestone target. Setting
// Amount to 0 turns the goal off (hides the progress bar everywhere).
// Reset restarts progress from zero without touching the target/label.
func (h *GoalHandler) Update(w http.ResponseWriter, r *http.Request, userID string) {
	req, ok := decodeJSON[updateGoalRequest](w, r)
	if !ok {
		return
	}

	req.Label = strings.TrimSpace(req.Label)
	if req.Amount < 0 || req.Amount > maxGoalAmount {
		writeError(w, http.StatusBadRequest, "Target donasi tidak valid.")
		return
	}
	if len(req.Label) > 100 {
		writeError(w, http.StatusBadRequest, "Label target maksimal 100 karakter.")
		return
	}

	if err := h.users.SetGoal(r.Context(), userID, req.Amount, req.Label, req.Reset); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan target donasi.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"saved": true})
}

type updateAlertPositionRequest struct {
	Position string `json:"position"`
}

// UpdateAlertPosition lets a creator choose where the donation alert appears
// on their OBS overlay — a corner instead of dead-center, so it doesn't
// cover whatever game or content is on screen.
func (h *GoalHandler) UpdateAlertPosition(w http.ResponseWriter, r *http.Request, userID string) {
	req, ok := decodeJSON[updateAlertPositionRequest](w, r)
	if !ok {
		return
	}

	if err := h.users.SetAlertPosition(r.Context(), userID, req.Position); err != nil {
		writeError(w, http.StatusBadRequest, "Posisi alert tidak valid.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"saved": true})
}
