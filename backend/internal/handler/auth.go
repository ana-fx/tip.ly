package handler

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"log"
	"net/http"
	"strings"
	"time"

	"tiply/backend/internal/auth"
	"tiply/backend/internal/email"
	"tiply/backend/internal/user"
	"tiply/backend/internal/verification"
)

const (
	tokenTTL        = 7 * 24 * time.Hour
	verificationTTL = 1 * time.Hour
)

type AuthHandler struct {
	users         *user.Repository
	verifications *verification.Repository
	emailer       *email.Mailer
	jwtSecret     string
	frontendURL   string
}

func NewAuthHandler(
	users *user.Repository,
	verifications *verification.Repository,
	emailer *email.Mailer,
	jwtSecret string,
	frontendURL string,
) *AuthHandler {
	return &AuthHandler{
		users:         users,
		verifications: verifications,
		emailer:       emailer,
		jwtSecret:     jwtSecret,
		frontendURL:   frontendURL,
	}
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type tokenResponse struct {
	Token string `json:"token"`
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		return
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "Email dan kata sandi wajib diisi.")
		return
	}

	u, err := h.users.FindByEmail(r.Context(), req.Email)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "Email atau kata sandi salah.")
		return
	}

	if !auth.VerifyPassword(u.PasswordHash, req.Password) {
		writeError(w, http.StatusUnauthorized, "Email atau kata sandi salah.")
		return
	}

	token, err := auth.IssueToken(h.jwtSecret, u.ID, tokenTTL)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat sesi.")
		return
	}

	writeJSON(w, http.StatusOK, tokenResponse{Token: token})
}

type registerInitRequest struct {
	Email string `json:"email"`
}

// RegisterInit starts the sign-up flow: it only takes an email, creates a
// time-limited verification token, and emails a link the user must open to
// finish creating the account (set username + password).
func (h *AuthHandler) RegisterInit(w http.ResponseWriter, r *http.Request) {
	var req registerInitRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		return
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || !strings.Contains(req.Email, "@") {
		writeError(w, http.StatusBadRequest, "Masukkan email yang valid.")
		return
	}

	if _, err := h.users.FindByEmail(r.Context(), req.Email); err == nil {
		writeError(w, http.StatusConflict, "Email sudah terdaftar.")
		return
	}

	token, err := generateToken()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat token verifikasi.")
		return
	}

	if _, err := h.verifications.Create(r.Context(), req.Email, token, time.Now().Add(verificationTTL)); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses pendaftaran.")
		return
	}

	verifyURL := h.frontendURL + "/register/complete?token=" + token
	if err := h.emailer.SendVerificationEmail(r.Context(), req.Email, verifyURL); err != nil {
		log.Printf("register-init: failed to send verification email to %s: %v", req.Email, err)
		writeError(w, http.StatusInternalServerError, "Gagal mengirim email verifikasi. Coba lagi.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"email": req.Email})
}

type verificationTokenResponse struct {
	Email string `json:"email"`
}

// ResolveToken lets the /register/complete page check a token is still
// valid and prefill the email before showing the account-completion form.
func (h *AuthHandler) ResolveToken(w http.ResponseWriter, r *http.Request) {
	token := r.URL.Query().Get("token")
	if token == "" {
		writeError(w, http.StatusBadRequest, "Token wajib diisi.")
		return
	}

	v, err := h.verifications.FindByToken(r.Context(), token)
	if err != nil || !v.Valid() {
		writeError(w, http.StatusBadRequest, "Link tidak valid atau sudah kedaluwarsa.")
		return
	}

	writeJSON(w, http.StatusOK, verificationTokenResponse{Email: v.Email})
}

type registerCompleteRequest struct {
	Token    string `json:"token"`
	Username string `json:"username"`
	Password string `json:"password"`
}

// RegisterComplete finishes the sign-up flow started by RegisterInit: given
// a still-valid token, it sets the username + password and creates the user.
func (h *AuthHandler) RegisterComplete(w http.ResponseWriter, r *http.Request) {
	var req registerCompleteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		return
	}

	req.Username = strings.TrimSpace(strings.ToLower(req.Username))

	if req.Token == "" || req.Username == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "Semua field wajib diisi.")
		return
	}
	if len(req.Password) < 8 {
		writeError(w, http.StatusBadRequest, "Kata sandi minimal 8 karakter.")
		return
	}

	v, err := h.verifications.FindByToken(r.Context(), req.Token)
	if err != nil || !v.Valid() {
		writeError(w, http.StatusBadRequest, "Link tidak valid atau sudah kedaluwarsa.")
		return
	}

	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses kata sandi.")
		return
	}

	u, err := h.users.Create(r.Context(), req.Username, req.Username, v.Email, hash)
	if err != nil {
		if err == user.ErrAlreadyExists {
			writeError(w, http.StatusConflict, "Username atau email sudah dipakai.")
			return
		}
		writeError(w, http.StatusInternalServerError, "Gagal membuat akun.")
		return
	}

	_ = h.verifications.MarkUsed(r.Context(), v.ID)

	token, err := auth.IssueToken(h.jwtSecret, u.ID, tokenTTL)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat sesi.")
		return
	}

	writeJSON(w, http.StatusCreated, tokenResponse{Token: token})
}

func generateToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}
