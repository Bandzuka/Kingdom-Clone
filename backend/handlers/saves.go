package handlers

import (
	"kingdom-clash/database"
	"kingdom-clash/models"
	"time"

	"github.com/gofiber/fiber/v2"
)

// HandleGetSaves gets all save files for the authenticated user
func HandleGetSaves(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string)

	rows, err := database.DB.Query(`
		SELECT id, user_id, slot_number, kingdom_name, current_level, current_score, last_played, created_at, updated_at
		FROM save_files
		WHERE user_id = $1
		ORDER BY slot_number
	`, userID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch saves"})
	}
	defer rows.Close()

	saves := []models.SaveFile{}
	for rows.Next() {
		var save models.SaveFile
		err := rows.Scan(&save.ID, &save.UserID, &save.SlotNumber, &save.KingdomName, 
			&save.CurrentLevel, &save.CurrentScore, &save.LastPlayed, &save.CreatedAt, &save.UpdatedAt)
		if err != nil {
			continue
		}
		saves = append(saves, save)
	}

	return c.JSON(saves)
}

// HandleCreateOrUpdateSave creates or updates a save file
func HandleCreateOrUpdateSave(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string)

	var req models.SaveFileRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Validate input
	if req.SlotNumber < 1 || req.SlotNumber > 3 {
		return c.Status(400).JSON(fiber.Map{"error": "Slot number must be 1, 2, or 3"})
	}

	if req.KingdomName == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Kingdom name is required"})
	}

	// Upsert save file
	var saveID string
	err := database.DB.QueryRow(`
		INSERT INTO save_files (user_id, slot_number, kingdom_name, current_level, current_score, last_played, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		ON CONFLICT (user_id, slot_number)
		DO UPDATE SET
			kingdom_name = EXCLUDED.kingdom_name,
			current_level = EXCLUDED.current_level,
			current_score = EXCLUDED.current_score,
			last_played = EXCLUDED.last_played,
			updated_at = EXCLUDED.updated_at
		RETURNING id
	`, userID, req.SlotNumber, req.KingdomName, req.CurrentLevel, req.CurrentScore, 
		time.Now(), time.Now()).Scan(&saveID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to save game"})
	}

	// Fetch the created/updated save
	var save models.SaveFile
	err = database.DB.QueryRow(`
		SELECT id, user_id, slot_number, kingdom_name, current_level, current_score, last_played, created_at, updated_at
		FROM save_files WHERE id = $1
	`, saveID).Scan(&save.ID, &save.UserID, &save.SlotNumber, &save.KingdomName,
		&save.CurrentLevel, &save.CurrentScore, &save.LastPlayed, &save.CreatedAt, &save.UpdatedAt)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch save"})
	}

	return c.JSON(save)
}

// HandleDeleteSave deletes a save file
func HandleDeleteSave(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string)
	slotNumber := c.Params("slot")

	result, err := database.DB.Exec(`
		DELETE FROM save_files
		WHERE user_id = $1 AND slot_number = $2
	`, userID, slotNumber)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete save"})
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Save not found"})
	}

	return c.JSON(fiber.Map{"message": "Save deleted successfully"})
}


