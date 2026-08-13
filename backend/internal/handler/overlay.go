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

func parseSince(r *http.Request) time.Time {
	since := time.Now()
	if raw := r.URL.Query().Get("since"); raw != "" {
		if parsed, err := time.Parse(time.RFC3339Nano, raw); err == nil {
			since = parsed
		}
	}
	return since
}

func toDonationResponses(donations []*donation.Donation) []donationResponse {
	res := make([]donationResponse, 0, len(donations))
	for _, d := range donations {
		res = append(res, toDonationResponse(*d))
	}
	return res
}

// resolveOverlayUser looks up the creator behind an overlay token, writing
// an error response and returning ok=false if the token is missing or
// unknown.
func (h *OverlayHandler) resolveOverlayUser(w http.ResponseWriter, r *http.Request) (u *user.User, ok bool) {
	token := r.PathValue("token")
	if token == "" {
		writeError(w, http.StatusBadRequest, "Token wajib diisi.")
		return nil, false
	}

	u, err := h.users.FindByOverlayToken(r.Context(), token)
	if writeUserLookupError(w, err, "Overlay tidak ditemukan.", "Gagal mengambil data overlay.") {
		return nil, false
	}
	return u, true
}

// ListDonations mendukung widget OBS: browser source di OBS polling endpoint
// ini secara berkala dengan ?since=<RFC3339> dan menampilkan alert untuk tiap
// donasi lunas yang baru muncul. Otentikasi lewat token acak di URL (bukan
// username) supaya URL overlay tidak mudah ditebak orang lain.
func (h *OverlayHandler) ListDonations(w http.ResponseWriter, r *http.Request) {
	u, ok := h.resolveOverlayUser(w, r)
	if !ok {
		return
	}

	donations, err := h.donations.ListPaidSince(r.Context(), u.ID, parseSince(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data donasi.")
		return
	}

	writeJSON(w, http.StatusOK, toDonationResponses(donations))
}

// ListReplays mendukung tombol "Tampilkan lagi" di dashboard: widget overlay
// polling endpoint ini terpisah dari ListDonations supaya donasi lama yang
// ditampilkan ulang tidak mengacaukan urutan/cursor donasi baru yang masuk.
func (h *OverlayHandler) ListReplays(w http.ResponseWriter, r *http.Request) {
	u, ok := h.resolveOverlayUser(w, r)
	if !ok {
		return
	}

	donations, err := h.donations.ListReplaysSince(r.Context(), u.ID, parseSince(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data donasi.")
		return
	}

	writeJSON(w, http.StatusOK, toDonationResponses(donations))
}

type overlayConfigResponse struct {
	AlertPosition string `json:"alertPosition"`
	goalFields
}

// Config mendukung progress bar milestone donasi dan posisi alert yang
// persisten di overlay OBS (terpisah dari alert donasi individual),
// di-polling lebih jarang karena datanya tidak seurgent alert baru.
func (h *OverlayHandler) Config(w http.ResponseWriter, r *http.Request) {
	u, ok := h.resolveOverlayUser(w, r)
	if !ok {
		return
	}

	goal, err := computeGoal(r.Context(), h.donations, u)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data overlay.")
		return
	}

	writeJSON(w, http.StatusOK, overlayConfigResponse{AlertPosition: u.AlertPosition, goalFields: goal})
}
