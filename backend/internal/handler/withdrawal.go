package handler

import (
	"net/http"
	"strings"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/withdrawal"
)

const minWithdrawalAmount = 50_000 // Rp 50.000, biar tidak sering-sering minta pencairan untuk nominal kecil.

type WithdrawalHandler struct {
	donations   *donation.Repository
	withdrawals *withdrawal.Repository
}

func NewWithdrawalHandler(donations *donation.Repository, withdrawals *withdrawal.Repository) *WithdrawalHandler {
	return &WithdrawalHandler{donations: donations, withdrawals: withdrawals}
}

func (h *WithdrawalHandler) availableBalance(r *http.Request, userID string) (int64, error) {
	paid, err := h.donations.SumPaidByRecipient(r.Context(), userID)
	if err != nil {
		return 0, err
	}
	withdrawn, err := h.withdrawals.SumPendingByUser(r.Context(), userID)
	if err != nil {
		return 0, err
	}
	return paid - withdrawn, nil
}

type balanceResponse struct {
	Balance int64 `json:"balance"`
}

// Balance mengembalikan saldo yang masih bisa ditarik (donasi lunas dikurangi
// permintaan penarikan yang sudah ada, supaya tidak bisa ditarik dua kali).
func (h *WithdrawalHandler) Balance(w http.ResponseWriter, r *http.Request, userID string) {
	balance, err := h.availableBalance(r, userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil saldo.")
		return
	}
	writeJSON(w, http.StatusOK, balanceResponse{Balance: balance})
}

type createWithdrawalRequest struct {
	Amount        int64  `json:"amount"`
	BankName      string `json:"bankName"`
	AccountNumber string `json:"accountNumber"`
	AccountHolder string `json:"accountHolder"`
}

type withdrawalResponse struct {
	ID            string `json:"id"`
	Amount        int64  `json:"amount"`
	BankName      string `json:"bankName"`
	AccountNumber string `json:"accountNumber"`
	AccountHolder string `json:"accountHolder"`
	Status        string `json:"status"`
	CreatedAt     string `json:"createdAt"`
}

// toWithdrawalResponse is the one place a withdrawal.Withdrawal becomes
// JSON — shared by the creator's own withdrawal list and (via embedding)
// the admin withdrawal list, so both views format fields the same way.
func toWithdrawalResponse(wd withdrawal.Withdrawal) withdrawalResponse {
	return withdrawalResponse{
		ID:            wd.ID,
		Amount:        wd.Amount,
		BankName:      wd.BankName,
		AccountNumber: wd.AccountNumber,
		AccountHolder: wd.AccountHolder,
		Status:        wd.Status,
		CreatedAt:     formatTimestamp(wd.CreatedAt),
	}
}

// CreateWithdrawal mencatat permintaan pencairan dana. Diproses manual oleh
// tim tip.ly (belum ada integrasi payout otomatis), jadi status awal selalu
// "pending" sampai tim memperbaruinya secara manual.
func (h *WithdrawalHandler) CreateWithdrawal(w http.ResponseWriter, r *http.Request, userID string) {
	req, ok := decodeJSON[createWithdrawalRequest](w, r)
	if !ok {
		return
	}

	req.BankName = strings.TrimSpace(req.BankName)
	req.AccountNumber = strings.TrimSpace(req.AccountNumber)
	req.AccountHolder = strings.TrimSpace(req.AccountHolder)

	if req.BankName == "" || req.AccountNumber == "" || req.AccountHolder == "" {
		writeError(w, http.StatusBadRequest, "Nama bank, nomor rekening, dan nama pemilik rekening wajib diisi.")
		return
	}
	if req.Amount < minWithdrawalAmount {
		writeError(w, http.StatusBadRequest, "Nominal penarikan minimal Rp 50.000.")
		return
	}

	balance, err := h.availableBalance(r, userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil saldo.")
		return
	}
	if req.Amount > balance {
		writeError(w, http.StatusBadRequest, "Saldo tidak cukup untuk nominal penarikan ini.")
		return
	}

	wd, err := h.withdrawals.Create(r.Context(), userID, req.Amount, req.BankName, req.AccountNumber, req.AccountHolder)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan permintaan penarikan.")
		return
	}

	writeJSON(w, http.StatusCreated, toWithdrawalResponse(*wd))
}

// ListMine mengembalikan riwayat permintaan penarikan dana user yang login.
func (h *WithdrawalHandler) ListMine(w http.ResponseWriter, r *http.Request, userID string) {
	withdrawals, err := h.withdrawals.ListByUser(r.Context(), userID, 20)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data penarikan.")
		return
	}

	res := make([]withdrawalResponse, 0, len(withdrawals))
	for _, wd := range withdrawals {
		res = append(res, toWithdrawalResponse(*wd))
	}

	writeJSON(w, http.StatusOK, res)
}
