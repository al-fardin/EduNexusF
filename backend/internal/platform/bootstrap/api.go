package bootstrap

import (
	"context"
	"github.com/edunexus/edunexus/internal/platform/config"
	"github.com/edunexus/edunexus/internal/platform/database"
	"github.com/edunexus/edunexus/internal/platform/logger"
	"github.com/edunexus/edunexus/internal/platform/security"
	"github.com/edunexus/edunexus/internal/platform/server"
	"time"
)

// Run starts the API with the existing configuration and runtime paths.
func Run() {
	log := logger.NewPretty()
	cfg, err := config.Load()
	if err != nil {
		log.Fatal().Err(err).Msg("Invalid server configuration")
	}

	dbCfg := database.NewConfig(cfg)

	db, err := database.Connect(dbCfg)
	if err != nil {
		log.Fatal().
			Err(err).
			Msg("Failed to connect to PostgreSQL")
	}
	defer db.Close()
	if cfg.AppEnv == "production" {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		var migrated bool
		err = db.QueryRow(ctx, `SELECT to_regclass('public.auth_request_budgets') IS NOT NULL`).Scan(&migrated)
		cancel()
		if err != nil || !migrated {
			log.Fatal().Msg("Production security migration 58 must be applied before starting the API")
		}
	}

	log.Info().
		Msg("PostgreSQL connected successfully")

	jwtService, err := security.NewJWT(cfg)
	if err != nil {
		log.Fatal().
			Err(err).
			Msg("Failed to initialize JWT")
	}

	app := server.New(cfg, db, jwtService)

	log.Info().
		Str("app", cfg.AppName).
		Str("environment", cfg.AppEnv).
		Str("port", cfg.AppPort).
		Msg("Starting EduNexus API")

	if err := app.Listen(":" + cfg.AppPort); err != nil {
		log.Fatal().
			Err(err).
			Msg("Failed to start server")
	}
}
