package handler

import "net/http"

func NewRouter(auth *AuthHandler, me *MeHandler, jwtSecret string) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("POST /api/auth/register", auth.Register)
	mux.HandleFunc("POST /api/auth/login", auth.Login)
	mux.HandleFunc("GET /api/me", WithAuth(jwtSecret, me.Me))

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	return mux
}
