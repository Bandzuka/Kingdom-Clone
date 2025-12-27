# Kingdom Clash Backend

Go API server for Kingdom Clash Web game.

## Setup

```bash
# Install dependencies
go mod download

# Run locally
go run main.go

# Build
go build -o kingdom-api

# Run with Docker
docker build -t kingdom-backend .
docker run -p 3000:3000 kingdom-backend
```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret key for JWT signing

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

### Profile
- `GET /api/v1/me` - Get current user profile
- `PATCH /api/v1/me` - Update user profile

### Runs
- `POST /api/v1/runs/start` - Start a new run
- `POST /api/v1/runs/finish` - Finish and validate run
- `GET /api/v1/runs/:id` - Get run details

### Leaderboards
- `GET /api/v1/leaderboards/:mode` - Get leaderboard for game mode

## Database Migrations

Migrations are located in `migrations/` directory and run automatically on container startup.







