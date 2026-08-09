package handler

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"tiply/backend/internal/auth"
	"tiply/backend/internal/user"
)

const tokenTTL = 7 * 24 * time.Hour

type AuthHandler struct {
	users     *user.Repository
	jwtSecret string
}

func NewAuthHandler(users *user.Repository, jwtSecret string) *AuthHandler {
	return &AuthHandler{users: users, jwtSecret: jwtSecret}
}

type registerRequest struct {
	Username    string `json:"username"`
	DisplayName string `json:"displayName"`
	Email       string `json:"email"`
	Password    string `json:"password"`
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type tokenResponse struct {
	Token string `json:"token"`
}

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	var req registerRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		return
	}

	req.Username = strings.TrimSpace(strings.ToLower(req.Username))
	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	req.DisplayName = strings.TrimSpace(req.DisplayName)

	if req.Username == "" || req.Email == "" || req.Password == "" || req.DisplayName == "" {
		writeError(w, http.StatusBadRequest, "Semua field wajib diisi.")
		return
	}
	if len(req.Password) < 8 {
		writeError(w, http.StatusBadRequest, "Password minimal 8 karakter.")
		return
	}

	hash, err := auth.HashPassword(req.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses password.")
		return
	}

	u, err := h.users.Create(r.Context(), req.Username, req.DisplayName, req.Email, hash)
	if err != nil {
		if err == user.ErrAlreadyExists {
			writeError(w, http.StatusConflict, "Username atau email sudah dipakai.")
			return
		}
		writeError(w, http.StatusInternalServerError, "Gagal membuat akun.")
		return
	}

	token, err := auth.IssueToken(h.jwtSecret, u.ID, tokenTTL)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat sesi.")
		return
	}

	writeJSON(w, http.StatusCreated, tokenResponse{Token: token})
}

func (h *AuthHandler) Login(w http.ResponseWriter, r *http.Request) {
	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		return
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "Email dan password wajib diisi.")
		return
	}

	u, err := h.users.FindByEmail(r.Context(), req.Email)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "Email atau password salah.")
		return
	}

	if !auth.VerifyPassword(u.PasswordHash, req.Password) {
		writeError(w, http.StatusUnauthorized, "Email atau password salah.")
		return
	}

	token, err := auth.IssueToken(h.jwtSecret, u.ID, tokenTTL)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat sesi.")
		return
	}

	writeJSON(w, http.StatusOK, tokenResponse{Token: token})
}
