package config

import "os"

type Config struct {
	Port               string
	DatabaseURL        string
	JWTSecret          string
	SMTPHost           string
	SMTPPort           string
	SMTPLogin          string
	SMTPPassword       string
	SenderEmail        string
	SenderName         string
	FrontendURL        string
	UploadsDir         string
	MidtransServerKey  string
	MidtransClientKey  string
	MidtransProduction bool
}

func Load() Config {
	return Config{
		Port:               getenv("PORT", "8080"),
		DatabaseURL:        getenv("DATABASE_URL", "postgres://postgres:root@localhost:5432/tiply?sslmode=disable"),
		JWTSecret:          getenv("JWT_SECRET", "dev-secret-change-me"),
		SMTPHost:           getenv("SMTP_HOST", "smtp-relay.brevo.com"),
		SMTPPort:           getenv("SMTP_PORT", "587"),
		SMTPLogin:          getenv("SMTP_LOGIN", ""),
		SMTPPassword:       getenv("SMTP_PASSWORD", ""),
		SenderEmail:        getenv("SENDER_EMAIL", "no-reply@tip.ly"),
		SenderName:         getenv("SENDER_NAME", "tip.ly"),
		FrontendURL:        getenv("FRONTEND_URL", "http://localhost:3000"),
		UploadsDir:         getenv("UPLOADS_DIR", "uploads/avatars"),
		MidtransServerKey:  getenv("MIDTRANS_SERVER_KEY", ""),
		MidtransClientKey:  getenv("MIDTRANS_CLIENT_KEY", ""),
		MidtransProduction: getenv("MIDTRANS_IS_PRODUCTION", "false") == "true",
	}
}

func getenv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
