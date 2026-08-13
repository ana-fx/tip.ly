package handler

import (
	"log"
	"math"
	"net/http"
	"strconv"
	"strings"

	"tiply/backend/internal/donation"
	"tiply/backend/internal/midtrans"
	"tiply/backend/internal/user"
)

const maxDonationAmount = 50_000_000 // Rp 50 juta, batas wajar untuk mencegah salah input/abuse.

type DonationHandler struct {
	users     *user.Repository
	donations *donation.Repository
	midtrans  *midtrans.Client
	serverKey string
}

func NewDonationHandler(users *user.Repository, donations *donation.Repository, midtransClient *midtrans.Client, midtransServerKey string) *DonationHandler {
	return &DonationHandler{users: users, donations: donations, midtrans: midtransClient, serverKey: midtransServerKey}
}

type publicProfileResponse struct {
	Username    string `json:"username"`
	DisplayName string `json:"displayName"`
	AvatarURL   string `json:"avatarUrl"`
	goalFields
}

// PublicProfile mengembalikan info creator yang aman ditampilkan ke publik
// (tanpa email) untuk halaman donasi tip.ly/{username}.
func (h *DonationHandler) PublicProfile(w http.ResponseWriter, r *http.Request) {
	username := normalize(r.PathValue("username"))
	if username == "" {
		writeError(w, http.StatusBadRequest, "Username wajib diisi.")
		return
	}

	u, err := h.users.FindByUsername(r.Context(), username)
	if writeUserLookupError(w, err, "Creator tidak ditemukan.", "Gagal mengambil data creator.") {
		return
	}

	goal, err := computeGoal(r.Context(), h.donations, u)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data creator.")
		return
	}

	writeJSON(w, http.StatusOK, publicProfileResponse{
		Username:    u.Username,
		DisplayName: u.DisplayName,
		AvatarURL:   u.AvatarURL,
		goalFields:  goal,
	})
}

type createDonationRequest struct {
	Username  string `json:"username"`
	DonorName string `json:"donorName"`
	Message   string `json:"message"`
	Amount    int64  `json:"amount"`
}

type createDonationResponse struct {
	ID        string `json:"id"`
	Status    string `json:"status"`
	SnapToken string `json:"snapToken,omitempty"`
}

// CreateDonation menyimpan donasi sebagai "pending", lalu membuat transaksi
// Snap di Midtrans dan mengembalikan token yang dipakai frontend untuk
// membuka popup pembayaran. Status donasi baru berubah jadi "paid" setelah
// notifikasi webhook Midtrans diterima di HandleNotification.
func (h *DonationHandler) CreateDonation(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeJSON[createDonationRequest](w, r)
	if !ok {
		return
	}

	req.Username = normalize(req.Username)
	req.DonorName = strings.TrimSpace(req.DonorName)
	req.Message = strings.TrimSpace(req.Message)

	if req.Username == "" {
		writeError(w, http.StatusBadRequest, "Username creator wajib diisi.")
		return
	}
	if req.Amount < 1000 {
		writeError(w, http.StatusBadRequest, "Nominal donasi minimal Rp 1.000.")
		return
	}
	if req.Amount > maxDonationAmount {
		writeError(w, http.StatusBadRequest, "Nominal donasi terlalu besar.")
		return
	}
	if req.DonorName == "" {
		req.DonorName = "Anonim"
	}

	recipient, err := h.users.FindByUsername(r.Context(), req.Username)
	if writeUserLookupError(w, err, "Creator tidak ditemukan.", "Gagal mengambil data creator.") {
		return
	}

	d, err := h.donations.Create(r.Context(), recipient.ID, req.DonorName, req.Message, req.Amount)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan donasi.")
		return
	}

	snap, err := h.midtrans.CreateTransaction(r.Context(), d.ID, d.Amount, d.DonorName)
	if err != nil {
		log.Printf("create-donation: failed to create midtrans transaction for %s: %v", d.ID, err)
		writeError(w, http.StatusInternalServerError, "Gagal membuat transaksi pembayaran. Coba lagi.")
		return
	}

	writeJSON(w, http.StatusCreated, createDonationResponse{ID: d.ID, Status: d.Status, SnapToken: snap.Token})
}

type midtransNotification struct {
	OrderID           string `json:"order_id"`
	StatusCode        string `json:"status_code"`
	GrossAmount       string `json:"gross_amount"`
	SignatureKey      string `json:"signature_key"`
	TransactionStatus string `json:"transaction_status"`
	FraudStatus       string `json:"fraud_status"`
}

// HandleNotification menerima webhook status pembayaran dari Midtrans dan
// memperbarui status donasi terkait. Signature diverifikasi dulu supaya
// endpoint ini tidak bisa dipalsukan pihak luar, lalu gross_amount dicocokkan
// ke nominal donasi yang tersimpan sebagai lapisan pertahanan tambahan.
func (h *DonationHandler) HandleNotification(w http.ResponseWriter, r *http.Request) {
	n, ok := decodeJSON[midtransNotification](w, r)
	if !ok {
		return
	}

	if !midtrans.VerifySignature(h.serverKey, n.OrderID, n.StatusCode, n.GrossAmount, n.SignatureKey) {
		writeError(w, http.StatusForbidden, "Signature tidak valid.")
		return
	}

	d, err := h.donations.FindByID(r.Context(), n.OrderID)
	if err != nil {
		writeError(w, http.StatusNotFound, "Donasi tidak ditemukan.")
		return
	}

	grossAmount, err := strconv.ParseFloat(n.GrossAmount, 64)
	if err != nil || int64(math.Round(grossAmount)) != d.Amount {
		log.Printf("notification: gross_amount mismatch for %s: got %q, expected %d", n.OrderID, n.GrossAmount, d.Amount)
		writeError(w, http.StatusBadRequest, "Nominal tidak sesuai.")
		return
	}

	status := mapMidtransStatus(n.TransactionStatus, n.FraudStatus)
	if status != "" {
		if err := h.donations.UpdateStatus(r.Context(), n.OrderID, status); err != nil {
			writeError(w, http.StatusInternalServerError, "Gagal memperbarui status donasi.")
			return
		}
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func mapMidtransStatus(transactionStatus, fraudStatus string) string {
	switch transactionStatus {
	case "capture":
		if fraudStatus == "accept" {
			return "paid"
		}
		return "pending"
	case "settlement":
		return "paid"
	case "pending":
		return "pending"
	case "deny", "cancel", "expire":
		return "failed"
	default:
		return ""
	}
}

type donationResponse struct {
	ID        string `json:"id"`
	DonorName string `json:"donorName"`
	Message   string `json:"message"`
	Amount    int64  `json:"amount"`
	Status    string `json:"status"`
	CreatedAt string `json:"createdAt"`
}

// toDonationResponse is the one place a donation.Donation becomes JSON —
// shared by the creator's own donation list, the overlay poller, and (via
// embedding) the admin donation list, so every view formats fields the same way.
func toDonationResponse(d donation.Donation) donationResponse {
	return donationResponse{
		ID:        d.ID,
		DonorName: d.DonorName,
		Message:   d.Message,
		Amount:    d.Amount,
		Status:    d.Status,
		CreatedAt: formatTimestamp(d.CreatedAt),
	}
}

// ListMine mengembalikan donasi terbaru yang diterima user yang sedang
// login, dipakai di dashboard "Donasi Terbaru".
func (h *DonationHandler) ListMine(w http.ResponseWriter, r *http.Request, userID string) {
	donations, err := h.donations.ListByRecipient(r.Context(), userID, 20)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal mengambil data donasi.")
		return
	}

	res := make([]donationResponse, 0, len(donations))
	for _, d := range donations {
		res = append(res, toDonationResponse(*d))
	}

	writeJSON(w, http.StatusOK, res)
}

// Replay flags a donation the creator already received to be shown again on
// their OBS overlay — for when they missed reading it live.
func (h *DonationHandler) Replay(w http.ResponseWriter, r *http.Request, userID string) {
	id := r.PathValue("id")

	ok, err := h.donations.MarkReplay(r.Context(), id, userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menampilkan ulang donasi.")
		return
	}
	if !ok {
		writeError(w, http.StatusNotFound, "Donasi tidak ditemukan.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]bool{"replayed": true})
}
