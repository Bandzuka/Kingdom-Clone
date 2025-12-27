# Backend Testing Guide

## 🚀 Step 1: Start the Services

Open a **Command Prompt** or **Git Bash** (not PowerShell) and run:

```bash
# Start PostgreSQL first
docker compose up -d postgres

# Wait 10 seconds for PostgreSQL to initialize
# Then start the backend
docker compose up -d backend

# Check if services are running
docker compose ps
```

You should see:
- `kingdom-postgres` - running on port 5432
- `kingdom-backend` - running on port 3000

---

## 🧪 Step 2: Test the API

### 2.1 Health Check
Open browser or use curl:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Kingdom Clash API is running"
}
```

### 2.2 Register a User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
```

Expected response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-here",
    "username": "testuser",
    "created_at": "2025-12-25T..."
  }
}
```

**SAVE THE TOKEN!** You'll need it for the next steps.

### 2.3 Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
```

Should return the same format as register.

### 2.4 Get Save Files (Protected)
Replace `YOUR_TOKEN_HERE` with the token from step 2.2:

```bash
curl http://localhost:3000/api/v1/saves \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Expected response (empty at first):
```json
[]
```

### 2.5 Create a Save File
```bash
curl -X POST http://localhost:3000/api/v1/saves \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"slot_number\":1,\"kingdom_name\":\"Test Kingdom\",\"current_level\":1,\"current_score\":0}"
```

Expected response:
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "slot_number": 1,
  "kingdom_name": "Test Kingdom",
  "current_level": 1,
  "current_score": 0,
  "last_played": "...",
  "created_at": "...",
  "updated_at": "..."
}
```

### 2.6 Get Save Files Again
```bash
curl http://localhost:3000/api/v1/saves \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Should now show the save file you created.

### 2.7 Update Save File (Same as Create)
```bash
curl -X POST http://localhost:3000/api/v1/saves \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"slot_number\":1,\"kingdom_name\":\"Test Kingdom\",\"current_level\":2,\"current_score\":5000}"
```

### 2.8 Delete Save File
```bash
curl -X DELETE http://localhost:3000/api/v1/saves/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Expected response:
```json
{
  "message": "Save deleted successfully"
}
```

---

## 🐛 Troubleshooting

### Backend won't start?
Check logs:
```bash
docker compose logs backend
```

### Database connection errors?
Make sure PostgreSQL is healthy:
```bash
docker compose logs postgres
```

### Port already in use?
Stop everything and restart:
```bash
docker compose down
docker compose up -d postgres
# Wait 10 seconds
docker compose up -d backend
```

---

## ✅ Success Criteria

If all these work, the backend is ready:
- ✅ Health check returns 200 OK
- ✅ Register creates a user and returns token
- ✅ Login returns token for existing user
- ✅ Get saves with token returns array
- ✅ Create save with token returns save object
- ✅ Update save changes level/score
- ✅ Delete save removes it

---

## 📝 Notes

- Tokens expire after **7 days**
- Username must be **3-50 characters**
- Password must be **6+ characters**
- Each user can have **3 save slots** (1, 2, 3)
- Saves are **unique per user and slot**

---

Once all tests pass, let me know and I'll integrate the frontend! 🎮




