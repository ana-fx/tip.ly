package handler

import (
	"net/http"
	"time"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/user"
	"tiply/backend/internal/withdrawal"
)

type AdminHandler struct {
	users       *user.Repository
	donations   *donation.Repository
	withdrawals *withdrawal.Repository
}

func NewAdminHandler(users *user.Repository, donations *donation.Repository, withdrawals *withdrawal.Repository) *AdminHandler {
	return &AdminHandler{users: users, donations: donations, withdrawals: withdrawals}
}

type adminStatsResponse struct {
	TotalUsers        int   `json:"totalUsers"`
	TotalPaidAmount   int64 `json:"totalPaidAmount"`
	TotalPaidCount    int   `json:"totalPaidCount"`
	TodayPaidAmount   int64 `json:"todayPaidAmount"`
	TodayPaidCount    int   `json:"todayPaidCount"`
	PendingWithdrawal int   `json:"pendingWithdrawalCount"`
}

func (h *AdminHandler) Stats(w http.ResponseWriter, r *http.Request) {
	userCount, err := h.users.Count(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil statistik.")
		return
	}

	donationStats, err := h.donations.GetStats(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil statistik.")
		return
	}

	pendingWithdrawals, err := h.withdrawals.CountByStatus(r.Context(), "pending")
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil statistik.")
		return
	}

	writeJSON(w, http.StatusOK, adminStatsResponse{
		TotalUsers:        userCount,
		TotalPaidAmount:   donationStats.TotalPaidAmount,
		TotalPaidCount:    donationStats.TotalPaidCount,
		TodayPaidAmount:   donationStats.TodayPaidAmount,
		TodayPaidCount:    donationStats.TodayPaidCount,
		PendingWithdrawal: pendingWithdrawals,
	})
}

type adminUserResponse struct {
	ID          string    `json:"id"`
	Username    string    `json:"username"`
	DisplayName string    `json:"displayName"`
	Email       string    `json:"email"`
	IsAdmin     bool      `json:"isAdmin"`
	Suspended   bool      `json:"suspended"`
	CreatedAt   time.Time `json:"createdAt"`
}

func (h *AdminHandler) ListUsers(w http.ResponseWriter, r *http.Request) {
	users, err := h.users.ListAll(r.Context(), 200)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data user.")
		return
	}

	res := make([]adminUserResponse, 0, len(users))
	for _, u := range users {
		res = append(res, adminUserResponse{
			ID:          u.ID,
			Username:    u.Username,
			DisplayName: u.DisplayName,
			Email:       u.Email,
			IsAdmin:     u.IsAdmin,
			Suspended:   u.Suspended,
			CreatedAt:   u.CreatedAt,
		})
	}

	writeJSON(w, http.StatusOK, res)
}

type setSuspendedRequest struct {
	Suspended bool `json:"suspended"`
}

func (h *AdminHandler) SetUserSuspended(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	req, ok := decodeJSON[setSuspendedRequest](w, r)
	if !ok {
		return
	}

	target, err := h.users.FindByID(r.Context(), id)
	if writeUserLookupError(w, err, "User tidak ditemukan.", "Gagal mengambil data user.") {
		return
	}
	if target.IsAdmin {
		writeError(w, http.StatusBadRequest, "Akun admin tidak bisa disuspend.")
		return
	}

	if err := h.users.SetSuspended(r.Context(), id, req.Suspended); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengubah status user.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"suspended": req.Suspended})
}

type adminDonationResponse struct {
	donationResponse
	RecipientUsername string `json:"recipientUsername"`
}

func (h *AdminHandler) ListDonations(w http.ResponseWriter, r *http.Request) {
	donations, err := h.donations.ListAllWithRecipient(r.Context(), 200)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data donasi.")
		return
	}

	res := make([]adminDonationResponse, 0, len(donations))
	for _, d := range donations {
		res = append(res, adminDonationResponse{
			donationResponse:  toDonationResponse(d.Donation),
			RecipientUsername: d.RecipientUsername,
		})
	}

	writeJSON(w, http.StatusOK, res)
}

type adminWithdrawalResponse struct {
	withdrawalResponse
	Username string `json:"username"`
}

func (h *AdminHandler) ListWithdrawals(w http.ResponseWriter, r *http.Request) {
	withdrawals, err := h.withdrawals.ListAllWithUser(r.Context(), 200)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data penarikan dana.")
		return
	}

	res := make([]adminWithdrawalResponse, 0, len(withdrawals))
	for _, wd := range withdrawals {
		res = append(res, adminWithdrawalResponse{
			withdrawalResponse: toWithdrawalResponse(wd.Withdrawal),
			Username:           wd.Username,
		})
	}

	writeJSON(w, http.StatusOK, res)
}

var validWithdrawalStatuses = map[string]bool{"pending": true, "completed": true, "rejected": true}

type updateWithdrawalStatusRequest struct {
	Status string `json:"status"`
}

func (h *AdminHandler) UpdateWithdrawalStatus(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	req, ok := decodeJSON[updateWithdrawalStatusRequest](w, r)
	if !ok {
		return
	}
	if !validWithdrawalStatuses[req.Status] {
		writeError(w, http.StatusBadRequest, "Status tidak valid.")
		return
	}

	if err := h.withdrawals.UpdateStatus(r.Context(), id, req.Status); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengubah status penarikan.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": req.Status})
}
