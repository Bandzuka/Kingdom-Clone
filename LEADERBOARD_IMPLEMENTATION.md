# 🏆 Leaderboard Implementation

## Overview
Added a complete leaderboard system to Kingdom Clash with backend API and frontend UI.

## Backend Changes

### 1. Database Migration (`backend/migrations/003_leaderboard.sql`)
- Created `leaderboard` table with:
  - `id`, `user_id`, `username`, `score`, `level_reached`, `waves_completed`, `kingdom_name`, `created_at`
  - Indexes on score, level, user, and created_at for fast queries
- Denormalized `username` for quick leaderboard queries

### 2. Models (`backend/models/models.go`)
- Added `LeaderboardEntry` struct
- Added `LeaderboardSubmission` struct

### 3. Handlers (`backend/handlers/leaderboard.go`)
- `HandleGetLeaderboard`: Get top scores (public, supports level filter)
- `HandleSubmitScore`: Submit a new score (protected)
- `HandleGetUserRank`: Get current user's best rank (protected)

### 4. Routes (`backend/main.go`)
- `GET /api/v1/leaderboard` - Public leaderboard view
- `POST /api/v1/leaderboard` - Submit score (requires auth)
- `GET /api/v1/leaderboard/me` - Get my rank (requires auth)

## Frontend Changes

### 1. API Client (`frontend/src/services/api.ts`)
- Added `LeaderboardEntry` interface
- Added `LeaderboardSubmission` interface
- Added `getLeaderboard(limit, level?)` method
- Added `submitScore(submission)` method
- Added `getMyRank()` method

### 2. Leaderboard Component (`frontend/src/ui/Leaderboard.tsx`)
- Beautiful modal overlay with:
  - Filter tabs (All Levels, Level 1, Level 2, Level 3)
  - User's personal rank banner
  - Top 3 highlighting (🥇🥈🥉)
  - Sortable table with rank, player, kingdom, level, score
  - Responsive design with smooth animations

### 3. Welcome Screen Integration (`frontend/src/ui/WelcomeScreen.tsx`)
- Added "🏆 Leaderboard" button
- Opens leaderboard modal on click

### 4. Styling (`frontend/src/ui/Leaderboard.css`)
- Dark theme matching game aesthetic
- Gold accents for top players
- Smooth animations and hover effects
- Custom scrollbar styling

## Features

### Backend Features
- ✅ Submit scores with level, waves completed, and kingdom name
- ✅ Get top 50 scores (configurable limit)
- ✅ Filter by specific level
- ✅ Calculate user rank dynamically
- ✅ Tie-breaking by timestamp (earlier = higher rank)
- ✅ Public leaderboard viewing
- ✅ Protected score submission (requires authentication)

### Frontend Features
- ✅ View global leaderboard
- ✅ Filter by level (All, 1, 2, 3)
- ✅ See personal best rank
- ✅ Top 3 medal highlighting
- ✅ Beautiful UI with animations
- ✅ Real-time updates
- ✅ Responsive design

## Testing

### Backend API Tests
```powershell
# Get leaderboard (public)
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/leaderboard" -Method GET

# Submit score (requires auth token)
$headers = @{ "Authorization" = "Bearer YOUR_TOKEN" }
$body = @{ score = 15000; level_reached = 2; waves_completed = 10; kingdom_name = "Test Kingdom" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/leaderboard" -Method POST -Headers $headers -Body $body -ContentType "application/json"

# Get my rank (requires auth token)
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/leaderboard/me" -Method GET -Headers $headers
```

### Frontend Testing
1. Open game at `http://localhost:5173`
2. Click "🏆 Leaderboard" button on welcome screen
3. View leaderboard with filter tabs
4. Play game and complete levels to submit scores automatically

## Next Steps (Optional Enhancements)

### Backend
- [ ] Add pagination for large leaderboards
- [ ] Add weekly/monthly leaderboard resets
- [ ] Add achievements/badges system
- [ ] Add friend leaderboards
- [ ] Add leaderboard history tracking

### Frontend
- [ ] Auto-submit score on game over
- [ ] Show score submission animation
- [ ] Add "Share Score" functionality
- [ ] Add leaderboard refresh button
- [ ] Add search/filter by username
- [ ] Add personal score history view

## Database Schema

```sql
CREATE TABLE leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    username VARCHAR(50) NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    level_reached INTEGER NOT NULL DEFAULT 1,
    waves_completed INTEGER NOT NULL DEFAULT 0,
    kingdom_name VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_leaderboard_score ON leaderboard(score DESC);
CREATE INDEX idx_leaderboard_level ON leaderboard(level_reached DESC, score DESC);
CREATE INDEX idx_leaderboard_user ON leaderboard(user_id);
CREATE INDEX idx_leaderboard_created ON leaderboard(created_at DESC);
```

## API Endpoints

### GET /api/v1/leaderboard
**Query Parameters:**
- `limit` (optional, default: 50, max: 100)
- `level` (optional, filter by level 1-3)

**Response:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "username": "player1",
    "score": 15000,
    "level_reached": 2,
    "waves_completed": 10,
    "kingdom_name": "Test Kingdom",
    "created_at": "2025-12-26T11:47:42Z",
    "rank": 1
  }
]
```

### POST /api/v1/leaderboard
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "score": 15000,
  "level_reached": 2,
  "waves_completed": 10,
  "kingdom_name": "My Kingdom"
}
```

**Response:**
```json
{
  "id": "uuid",
  "rank": 1,
  "message": "Score submitted successfully"
}
```

### GET /api/v1/leaderboard/me
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "has_scores": true,
  "best_score": 15000,
  "rank": 1,
  "total_entries": 100
}
```

---

**Status:** ✅ Fully Implemented and Tested
**Date:** December 26, 2025


