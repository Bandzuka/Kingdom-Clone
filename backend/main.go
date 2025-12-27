package main

import (
	"kingdom-clash/auth"
	"kingdom-clash/database"
	"kingdom-clash/handlers"
	"kingdom-clash/middleware"
	"log"
	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// Initialize database
	if err := database.Init(); err != nil {
		log.Fatal("Failed to initialize database:", err)
	}
	defer database.Close()

	// Initialize auth
	auth.Init()

	// Create Fiber app
	app := fiber.New(fiber.Config{
		AppName: "Kingdom Clash API",
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
	}))

	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status": "ok",
			"message": "Kingdom Clash API is running",
		})
	})

	// API routes
	api := app.Group("/api/v1")

	// Auth routes (public)
	authGroup := api.Group("/auth")
	authGroup.Post("/register", handlers.HandleRegister)
	authGroup.Post("/login", handlers.HandleLogin)

	// Save files routes (protected)
	saves := api.Group("/saves", middleware.AuthRequired)
	saves.Get("/", handlers.HandleGetSaves)
	saves.Post("/", handlers.HandleCreateOrUpdateSave)
	saves.Delete("/:slot", handlers.HandleDeleteSave)

	// Leaderboard routes
	leaderboard := api.Group("/leaderboard")
	leaderboard.Get("/", handlers.HandleGetLeaderboard)                             // Public - anyone can view
	leaderboard.Post("/", middleware.AuthRequired, handlers.HandleSubmitScore)      // Protected - submit score
	leaderboard.Get("/me", middleware.AuthRequired, handlers.HandleGetUserRank)     // Protected - get my rank

	// Get port from environment or use default
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	log.Printf("🚀 Server starting on port %s", port)
	if err := app.Listen(":" + port); err != nil {
		log.Fatal(err)
	}
}




