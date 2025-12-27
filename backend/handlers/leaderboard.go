package handlers

import (
	"database/sql"
	"kingdom-clash/database"
	"kingdom-clash/models"
	"strconv"

	"github.com/gofiber/fiber/v2"
)

// HandleGetLeaderboard gets top scores from leaderboard
func HandleGetLeaderboard(c *fiber.Ctx) error {
	// Get query parameters
	limitStr := c.Query("limit", "50") // Default to top 50
	levelFilter := c.Query("level", "")  // Optional level filter

	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit < 1 || limit > 100 {
		limit = 50
	}

	var rows *sql.Rows
	
	if levelFilter != "" {
		// Filter by specific level
		rows, err = database.DB.Query(`
			SELECT id, user_id, username, score, level_reached, waves_completed, kingdom_name, created_at
			FROM leaderboard
			WHERE level_reached = $1
			ORDER BY score DESC, created_at ASC
			LIMIT $2
		`, levelFilter, limit)
	} else {
		// All-time leaderboard
		rows, err = database.DB.Query(`
			SELECT id, user_id, username, score, level_reached, waves_completed, kingdom_name, created_at
			FROM leaderboard
			ORDER BY score DESC, created_at ASC
			LIMIT $1
		`, limit)
	}

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to fetch leaderboard"})
	}
	defer rows.Close()

	entries := []models.LeaderboardEntry{}
	rank := 1
	for rows.Next() {
		var entry models.LeaderboardEntry
		err := rows.Scan(
			&entry.ID, 
			&entry.UserID, 
			&entry.Username, 
			&entry.Score, 
			&entry.LevelReached, 
			&entry.WavesCompleted,
			&entry.KingdomName, 
			&entry.CreatedAt,
		)
		if err != nil {
			continue
		}
		entry.Rank = rank
		entries = append(entries, entry)
		rank++
	}

	return c.JSON(entries)
}

// HandleSubmitScore submits a new score to leaderboard
func HandleSubmitScore(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string)

	var req models.LeaderboardSubmission
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Validate input
	if req.Score < 0 {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid score"})
	}
	if req.LevelReached < 1 || req.LevelReached > 3 {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid level"})
	}

	// Get username
	var username string
	err := database.DB.QueryRow(`SELECT handle FROM users WHERE id = $1`, userID).Scan(&username)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get user info"})
	}

	// Insert score into leaderboard
	var entryID string
	err = database.DB.QueryRow(`
		INSERT INTO leaderboard (user_id, username, score, level_reached, waves_completed, kingdom_name)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`, userID, username, req.Score, req.LevelReached, req.WavesCompleted, req.KingdomName).Scan(&entryID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to submit score"})
	}

	// Calculate user's rank
	var rank int
	err = database.DB.QueryRow(`
		SELECT COUNT(*) + 1
		FROM leaderboard
		WHERE score > $1 OR (score = $1 AND created_at < (SELECT created_at FROM leaderboard WHERE id = $2))
	`, req.Score, entryID).Scan(&rank)
	
	if err != nil {
		rank = 0 // Unknown rank if query fails
	}

	return c.Status(201).JSON(fiber.Map{
		"id": entryID,
		"rank": rank,
		"message": "Score submitted successfully",
	})
}

// HandleGetUserRank gets the current user's best rank and scores
func HandleGetUserRank(c *fiber.Ctx) error {
	userID := c.Locals("user_id").(string)

	// Get user's best score and rank
	var bestScore int
	var bestRank int
	var totalEntries int

	err := database.DB.QueryRow(`
		SELECT score FROM leaderboard
		WHERE user_id = $1
		ORDER BY score DESC
		LIMIT 1
	`, userID).Scan(&bestScore)

	if err != nil {
		// User has no scores yet
		return c.JSON(fiber.Map{
			"has_scores": false,
			"best_score": 0,
			"rank": 0,
			"total_entries": 0,
		})
	}

	// Calculate rank
	database.DB.QueryRow(`
		SELECT COUNT(*)
		FROM leaderboard
		WHERE score > $1
	`, bestScore).Scan(&bestRank)
	bestRank++ // Convert count to rank (1-based)

	// Get total entries
	database.DB.QueryRow(`SELECT COUNT(*) FROM leaderboard`).Scan(&totalEntries)

	return c.JSON(fiber.Map{
		"has_scores": true,
		"best_score": bestScore,
		"rank": bestRank,
		"total_entries": totalEntries,
	})
}

