package handler

import (
	"net/http"
	"strings"

	"tiply/backend/internal/auth"
	"tiply/backend/internal/user"
)

// WithAuth wraps a handler that needs the caller's user ID, extracted from a
// "Authorization: Bearer <token>" header.
func WithAuth(jwtSecret string, next func(w http.ResponseWriter, r *http.Request, userID string)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		authHeader := r.Header.Get("Authorization")
		token, ok := strings.CutPrefix(authHeader, "Bearer ")
		if !ok || token == "" {
			writeError(w, http.StatusUnauthorized, "Tidak terautentikasi.")
			return
		}

		claims, err := auth.ParseToken(jwtSecret, token)
		if err != nil {
			writeError(w, http.StatusUnauthorized, "Sesi tidak valid.")
			return
		}

		next(w, r, claims.UserID)
	}
}

// WithAdmin builds on WithAuth: it resolves the caller's user record and
// rejects the request unless is_admin is set, so admin-only routes stay
// protected even though the JWT itself carries no role information.
func WithAdmin(jwtSecret string, users *user.Repository, next http.HandlerFunc) http.HandlerFunc {
	return WithAuth(jwtSecret, func(w http.ResponseWriter, r *http.Request, userID string) {
		u, err := users.FindByID(r.Context(), userID)
		if err != nil || !u.IsAdmin {
			writeError(w, http.StatusForbidden, "Akses ditolak.")
			return
		}
		next(w, r)
	})
}

// WithCORS allows cross-origin GET requests. It's only needed for the overlay
// endpoint, which OBS's browser source fetches directly from the page's own
// origin rather than through a same-origin Next.js server — everything else
// is called server-side, where CORS doesn't apply.
func WithCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		next(w, r)
	}
}
