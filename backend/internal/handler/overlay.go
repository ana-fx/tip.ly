package handler

import (
	"net/http"
	"time"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/user"
)

type OverlayHandler struct {
	users     *user.Repository
	donations *donation.Repository
}

func NewOverlayHandler(users *user.Repository, donations *donation.Repository) *OverlayHandler {
	return &OverlayHandler{users: users, donations: donations}
}

// ListDonations mendukung widget OBS: browser source di OBS polling endpoint
// ini secara berkala dengan ?since=<RFC3339> dan menampilkan alert untuk tiap
// donasi lunas yang baru muncul. Otentikasi lewat token acak di URL (bukan
// username) supaya URL overlay tidak mudah ditebak orang lain.
func (h *OverlayHandler) ListDonations(w http.ResponseWriter, r *http.Request) {
	token := r.PathValue("token")
	if token == "" {
		writeError(w, http.StatusBadRequest, "Token wajib diisi.")
		return
	}

	u, err := h.users.FindByOverlayToken(r.Context(), token)
	if writeUserLookupError(w, err, "Overlay tidak ditemukan.", "Gagal mengambil data overlay.") {
		return
	}

	since := time.Now()
	if raw := r.URL.Query().Get("since"); raw != "" {
		if parsed, err := time.Parse(time.RFC3339, raw); err == nil {
			since = parsed
		}
	}

	donations, err := h.donations.ListPaidSince(r.Context(), u.ID, since)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data donasi.")
		return
	}

	res := make([]donationResponse, 0, len(donations))
	for _, d := range donations {
		res = append(res, donationResponse{
			ID:        d.ID,
			DonorName: d.DonorName,
			Message:   d.Message,
			Amount:    d.Amount,
			Status:    d.Status,
			CreatedAt: d.CreatedAt.Format(time.RFC3339),
		})
	}

	writeJSON(w, http.StatusOK, res)
}
