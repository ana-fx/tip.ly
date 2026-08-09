package main

import (
	"context"
	"log"
	"net/http"

	"github.com/joho/godotenv"

	"tiply/backend/internal/config"
	"tiply/backend/internal/db"
	"tiply/backend/internal/handler"
	"tiply/backend/internal/user"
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
	authHandler := handler.NewAuthHandler(users, cfg.JWTSecret)
	meHandler := handler.NewMeHandler(users)
	router := handler.NewRouter(authHandler, meHandler, cfg.JWTSecret)

	addr := ":" + cfg.Port
	log.Printf("tip.ly backend listening on %s", addr)
	if err := http.ListenAndServe(addr, router); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
