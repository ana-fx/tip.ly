package main

import (
	"context"
	"log"
	"net/http"

	"github.com/joho/godotenv"

	"tiply/backend/internal/config"
	"tiply/backend/internal/db"
	"tiply/backend/internal/email"
	"tiply/backend/internal/handler"
	"tiply/backend/internal/user"
	"tiply/backend/internal/verification"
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
	emailer := email.NewMailer(cfg.SMTPHost, cfg.SMTPPort, cfg.SMTPLogin, cfg.SMTPPassword, cfg.SenderEmail, cfg.SenderName)
	authHandler := handler.NewAuthHandler(users, verifications, emailer, cfg.JWTSecret, cfg.FrontendURL)
	meHandler := handler.NewMeHandler(users)
	avatarHandler := handler.NewAvatarHandler(users, cfg.UploadsDir)
	router := handler.NewRouter(authHandler, meHandler, avatarHandler, cfg.JWTSecret, cfg.UploadsDir)

	addr := ":" + cfg.Port
	log.Printf("tip.ly backend listening on %s", addr)
	if err := http.ListenAndServe(addr, router); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
