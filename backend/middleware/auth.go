package middleware

import (
	"kingdom-clash/auth"
	"strings"

	"github.com/gofiber/fiber/v2"
)

// AuthRequired middleware checks for valid JWT token
func AuthRequired(c *fiber.Ctx) error {
	authHeader := c.Get("Authorization")
	if authHeader == "" {
		return c.Status(401).JSON(fiber.Map{"error": "No authorization header"})
	}

	// Expected format: "Bearer <token>"
	parts := strings.Split(authHeader, " ")
	if len(parts) != 2 || parts[0] != "Bearer" {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid authorization format"})
	}

	token := parts[1]
	userID, err := auth.ValidateToken(token)
	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid token"})
	}

	// Store user ID in context for use in handlers
	c.Locals("user_id", userID)
	return c.Next()
}




