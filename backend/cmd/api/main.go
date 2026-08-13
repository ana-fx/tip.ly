package main

import (
	"context"
	"log"
	"net/http"

	"github.com/joho/godotenv"

	"tiply/backend/internal/config"
	"tiply/backend/internal/db"
	"tiply/backend/internal/donation"
	"tiply/backend/internal/email"
	"tiply/backend/internal/handler"
	"tiply/backend/internal/midtrans"
	"tiply/backend/internal/user"
	"tiply/backend/internal/verification"
	"tiply/backend/internal/withdrawal"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()

	ctx := context.Background()
	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer pool.Close()

	users := user.NewRepository(pool)
	verifications := verification.NewRepository(pool)
	donations := donation.NewRepository(pool)
	withdrawals := withdrawal.NewRepository(pool)
	emailer := email.NewMailer(cfg.SMTPHost, cfg.SMTPPort, cfg.SMTPLogin, cfg.SMTPPassword, cfg.SenderEmail, cfg.SenderName)
	midtransClient := midtrans.NewClient(cfg.MidtransServerKey, cfg.MidtransProduction)
	authHandler := handler.NewAuthHandler(users, verifications, emailer, cfg.JWTSecret, cfg.FrontendURL)
	meHandler := handler.NewMeHandler(users, donations)
	avatarHandler := handler.NewAvatarHandler(users, cfg.UploadsDir)
	donationHandler := handler.NewDonationHandler(users, donations, midtransClient, cfg.MidtransServerKey)
	withdrawalHandler := handler.NewWithdrawalHandler(donations, withdrawals)
	overlayHandler := handler.NewOverlayHandler(users, donations)
	adminHandler := handler.NewAdminHandler(users, donations, withdrawals)
	goalHandler := handler.NewGoalHandler(users)
	router := handler.NewRouter(authHandler, meHandler, avatarHandler, donationHandler, withdrawalHandler, overlayHandler, adminHandler, goalHandler, users, cfg.JWTSecret, cfg.UploadsDir)

	addr := ":" + cfg.Port
	log.Printf("tip.ly backend listening on %s", addr)
	if err := http.ListenAndServe(addr, router); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
