package handler

import (
	"net/http"

	"tiply/backend/internal/user"
)

func NewRouter(
	auth *AuthHandler,
	me *MeHandler,
	avatar *AvatarHandler,
	donations *DonationHandler,
	withdrawals *WithdrawalHandler,
	overlay *OverlayHandler,
	admin *AdminHandler,
	goal *GoalHandler,
	users *user.Repository,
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
	mux.HandleFunc("POST /api/me/donations/{id}/replay", WithAuth(jwtSecret, donations.Replay))
	mux.HandleFunc("GET /api/me/balance", WithAuth(jwtSecret, withdrawals.Balance))
	mux.HandleFunc("GET /api/me/withdrawals", WithAuth(jwtSecret, withdrawals.ListMine))
	mux.HandleFunc("POST /api/me/withdrawals", WithAuth(jwtSecret, withdrawals.CreateWithdrawal))
	mux.HandleFunc("PATCH /api/me/goal", WithAuth(jwtSecret, goal.Update))
	mux.HandleFunc("PATCH /api/me/alert-position", WithAuth(jwtSecret, goal.UpdateAlertPosition))

	mux.HandleFunc("GET /api/users/{username}/public", donations.PublicProfile)
	mux.HandleFunc("POST /api/donations", donations.CreateDonation)
	mux.HandleFunc("POST /api/donations/notification", donations.HandleNotification)

	mux.HandleFunc("GET /api/overlay/{token}/donations", WithCORS(overlay.ListDonations))
	mux.HandleFunc("GET /api/overlay/{token}/replays", WithCORS(overlay.ListReplays))
	mux.HandleFunc("GET /api/overlay/{token}/config", WithCORS(overlay.Config))

	mux.HandleFunc("GET /api/admin/stats", WithAdmin(jwtSecret, users, admin.Stats))
	mux.HandleFunc("GET /api/admin/users", WithAdmin(jwtSecret, users, admin.ListUsers))
	mux.HandleFunc("PATCH /api/admin/users/{id}/suspended", WithAdmin(jwtSecret, users, admin.SetUserSuspended))
	mux.HandleFunc("GET /api/admin/donations", WithAdmin(jwtSecret, users, admin.ListDonations))
	mux.HandleFunc("GET /api/admin/withdrawals", WithAdmin(jwtSecret, users, admin.ListWithdrawals))
	mux.HandleFunc("PATCH /api/admin/withdrawals/{id}/status", WithAdmin(jwtSecret, users, admin.UpdateWithdrawalStatus))

	mux.Handle("GET /uploads/avatars/", http.StripPrefix("/uploads/avatars/", http.FileServer(http.Dir(uploadsDir))))

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	return mux
}
