package handler

import "net/http"

func NewRouter(
	auth *AuthHandler,
	me *MeHandler,
	avatar *AvatarHandler,
	donations *DonationHandler,
	withdrawals *WithdrawalHandler,
	overlay *OverlayHandler,
	jwtSecret, uploadsDir string,
) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("POST /api/auth/register-init", auth.RegisterInit)
	mux.HandleFunc("GET /api/auth/register-token", auth.ResolveToken)
	mux.HandleFunc("POST /api/auth/register-complete", auth.RegisterComplete)
	mux.HandleFunc("POST /api/auth/login", auth.Login)
	mux.HandleFunc("GET /api/me", WithAuth(jwtSecret, me.Me))
	mux.HandleFunc("POST /api/me/avatar", WithAuth(jwtSecret, avatar.UploadAvatar))
	mux.HandleFunc("GET /api/me/donations", WithAuth(jwtSecret, donations.ListMine))
	mux.HandleFunc("GET /api/me/balance", WithAuth(jwtSecret, withdrawals.Balance))
	mux.HandleFunc("GET /api/me/withdrawals", WithAuth(jwtSecret, withdrawals.ListMine))
	mux.HandleFunc("POST /api/me/withdrawals", WithAuth(jwtSecret, withdrawals.CreateWithdrawal))

	mux.HandleFunc("GET /api/users/{username}/public", donations.PublicProfile)
	mux.HandleFunc("POST /api/donations", donations.CreateDonation)
	mux.HandleFunc("POST /api/donations/notification", donations.HandleNotification)

	mux.HandleFunc("GET /api/overlay/{token}/donations", WithCORS(overlay.ListDonations))

	mux.Handle("GET /uploads/avatars/", http.StripPrefix("/uploads/avatars/", http.FileServer(http.Dir(uploadsDir))))

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	return mux
}
