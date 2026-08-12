package handler

import (
	"net/http"

	"tiply/backend/internal/user"
)

type MeHandler struct {
	users *user.Repository
}

func NewMeHandler(users *user.Repository) *MeHandler {
	return &MeHandler{users: users}
}

type meResponse struct {
	Username     string `json:"username"`
	DisplayName  string `json:"displayName"`
	Email        string `json:"email"`
	AvatarURL    string `json:"avatarUrl"`
	OverlayToken string `json:"overlayToken"`
}

func (h *MeHandler) Me(w http.ResponseWriter, r *http.Request, userID string) {
	u, err := h.users.FindByID(r.Context(), userID)
	if writeUserLookupError(w, err, "User tidak ditemukan.", "Gagal mengambil data user.") {
		return
	}

	writeJSON(w, http.StatusOK, meResponse{
		Username:     u.Username,
		DisplayName:  u.DisplayName,
		Email:        u.Email,
		AvatarURL:    u.AvatarURL,
		OverlayToken: u.OverlayToken,
	})
}
