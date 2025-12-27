package models

import "time"

// User represents a user account
type User struct {
	ID           string    `json:"id"`
	Username     string    `json:"username"`
	PasswordHash string    `json:"-"` // Never send password hash to client
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// SaveFile represents a game save slot
type SaveFile struct {
	ID           string    `json:"id"`
	UserID       string    `json:"user_id"`
	SlotNumber   int       `json:"slot_number"`
	KingdomName  string    `json:"kingdom_name"`
	CurrentLevel int       `json:"current_level"`
	CurrentScore int       `json:"current_score"`
	LastPlayed   time.Time `json:"last_played"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// RegisterRequest for user registration
type RegisterRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

// LoginRequest for user login
type LoginRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

// AuthResponse for login/register response
type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

// SaveFileRequest for creating/updating save files
type SaveFileRequest struct {
	SlotNumber   int    `json:"slot_number"`
	KingdomName  string `json:"kingdom_name"`
	CurrentLevel int    `json:"current_level"`
	CurrentScore int    `json:"current_score"`
}

// LeaderboardEntry represents a leaderboard entry
type LeaderboardEntry struct {
	ID              string    `json:"id"`
	UserID          string    `json:"user_id"`
	Username        string    `json:"username"`
	Score           int       `json:"score"`
	LevelReached    int       `json:"level_reached"`
	WavesCompleted  int       `json:"waves_completed"`
	KingdomName     string    `json:"kingdom_name"`
	CreatedAt       time.Time `json:"created_at"`
	Rank            int       `json:"rank"` // Calculated field
}

// LeaderboardSubmission for submitting scores
type LeaderboardSubmission struct {
	Score          int    `json:"score"`
	LevelReached   int    `json:"level_reached"`
	WavesCompleted int    `json:"waves_completed"`
	KingdomName    string `json:"kingdom_name"`
}



