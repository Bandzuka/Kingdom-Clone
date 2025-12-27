package handlers

import (
	"database/sql"
	"kingdom-clash/auth"
	"kingdom-clash/database"
	"kingdom-clash/models"
	"strings"

	"github.com/gofiber/fiber/v2"
)

// HandleRegister creates a new user account
func HandleRegister(c *fiber.Ctx) error {
	var req models.RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Validate input
	if req.Username == "" || req.Password == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Username and password are required"})
	}

	if len(req.Username) < 3 || len(req.Username) > 50 {
		return c.Status(400).JSON(fiber.Map{"error": "Username must be 3-50 characters"})
	}

	if len(req.Password) < 6 {
		return c.Status(400).JSON(fiber.Map{"error": "Password must be at least 6 characters"})
	}

	// Hash password
	passwordHash, err := auth.HashPassword(req.Password)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to hash password"})
	}

	// Insert user into database
	var userID string
	err = database.DB.QueryRow(`
		INSERT INTO users (handle, password_hash)
		VALUES ($1, $2)
		RETURNING id
	`, strings.ToLower(req.Username), passwordHash).Scan(&userID)

	if err != nil {
		if strings.Contains(err.Error(), "unique") || strings.Contains(err.Error(), "duplicate") {
			return c.Status(409).JSON(fiber.Map{"error": "Username already exists"})
		}
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create user"})
	}

	// Generate JWT token
	token, err := auth.GenerateToken(userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate token"})
	}

	// Fetch created user
	var user models.User
	err = database.DB.QueryRow(`
		SELECT id, handle, created_at, updated_at
		FROM users WHERE id = $1
	`, userID).Scan(&user.ID, &user.Username, &user.CreatedAt, &user.UpdatedAt)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch user"})
	}

	return c.Status(201).JSON(models.AuthResponse{
		Token: token,
		User:  user,
	})
}

// HandleLogin authenticates a user
func HandleLogin(c *fiber.Ctx) error {
	var req models.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Validate input
	if req.Username == "" || req.Password == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Username and password are required"})
	}

	// Fetch user from database
	var user models.User
	err := database.DB.QueryRow(`
		SELECT id, handle, password_hash, created_at, updated_at
		FROM users WHERE handle = $1
	`, strings.ToLower(req.Username)).Scan(&user.ID, &user.Username, &user.PasswordHash, &user.CreatedAt, &user.UpdatedAt)

	if err == sql.ErrNoRows {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid username or password"})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch user"})
	}

	// Check password
	if !auth.CheckPassword(req.Password, user.PasswordHash) {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid username or password"})
	}

	// Generate JWT token
	token, err := auth.GenerateToken(user.ID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate token"})
	}

	// Clear password hash before sending
	user.PasswordHash = ""

	return c.JSON(models.AuthResponse{
		Token: token,
		User:  user,
	})
}




