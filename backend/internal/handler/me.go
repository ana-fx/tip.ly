package handler

import (
	"net/http"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/user"
)

type MeHandler struct {
	users     *user.Repository
	donations *donation.Repository
}

func NewMeHandler(users *user.Repository, donations *donation.Repository) *MeHandler {
	return &MeHandler{users: users, donations: donations}
}

type meResponse struct {
	Username      string `json:"username"`
	DisplayName   string `json:"displayName"`
	Email         string `json:"email"`
	AvatarURL     string `json:"avatarUrl"`
	OverlayToken  string `json:"overlayToken"`
	IsAdmin       bool   `json:"isAdmin"`
	AlertPosition string `json:"alertPosition"`
	goalFields
}

func (h *MeHandler) Me(w http.ResponseWriter, r *http.Request, userID string) {
	u, err := h.users.FindByID(r.Context(), userID)
	if writeUserLookupError(w, err, "User tidak ditemukan.", "Gagal mengambil data user.") {
		return
	}

	goal, err := computeGoal(r.Context(), h.donations, u)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data user.")
		return
	}

	writeJSON(w, http.StatusOK, meResponse{
		Username:      u.Username,
		DisplayName:   u.DisplayName,
		Email:         u.Email,
		AvatarURL:     u.AvatarURL,
		OverlayToken:  u.OverlayToken,
		IsAdmin:       u.IsAdmin,
		AlertPosition: u.AlertPosition,
		goalFields:    goal,
	})
}
