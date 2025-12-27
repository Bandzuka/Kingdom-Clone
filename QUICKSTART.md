# 🚀 Quick Start Guide - Kingdom Clash Web

Get the game running in **under 2 minutes!**

---

## Option 1: Frontend Only (Fastest) ⚡

Perfect for **playing the game immediately** without backend setup.

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies (first time only)
npm install

# 3. Start the game!
npm run dev
```

**🎮 Play at**: http://localhost:5174

**That's it!** The game is fully playable without the backend.

---

## Option 2: Full Stack with Docker 🐳

Includes PostgreSQL, Redis, Backend API, and Frontend.

### Prerequisites
- Docker Desktop installed
- Docker Compose available

```bash
# 1. From project root, start all services
docker-compose up

# Wait for all services to start (30-60 seconds)
```

**🎮 Play at**: http://localhost  
**📡 API**: http://localhost:3000  
**🏥 Health Check**: http://localhost:3000/health

To stop:
```bash
docker-compose down
```

---

## 🎮 How to Play

### Controls
1. **Click "Start Game"** - Begins the first wave
2. **Click Green Circles** - Opens tower menu at build spots
3. **Choose Tower** - Select from 4 tower types
4. **Watch & Earn** - Towers automatically attack, you earn gold

### Tower Types
| Tower | Cost | Best For |
|-------|------|----------|
| 🏹 Archer | 50g | Fast attacks, good all-around |
| 🔮 Mage | 75g | Heavy damage, ignores armor |
| 💣 Artillery | 100g | Long range, slow but powerful |
| ⚔️ Barracks | 60g | Blocks enemies (WIP) |

### Strategy Tips
- **Start with Archers** - They're cheap and effective
- **Mages for Brutes** - They pierce armor
- **Artillery for Range** - Place in the back
- **Cover the curves** - Enemies slow down at turns

### Objective
- Prevent enemies from reaching the end of the path
- You have **20 lives** - each enemy that leaks costs 1 life
- Survive **10 waves** to win
- Earn gold by killing enemies

---

## 🧪 Run Tests

```bash
cd frontend

# Run tests once
npm test

# Run tests in UI mode (interactive)
npm run test:ui

# Generate coverage report
npm run test:coverage
```

---

## 🏗️ Build for Production

```bash
cd frontend
npm run build

# Output in frontend/dist/
# Serve with any static file server
```

---

## 📂 Project Overview

```
V1.0/
├── frontend/          React + PixiJS game
├── backend/           Go API server
├── shared/            Shared type definitions
└── docker-compose.yml Full stack orchestration
```

### Key Files
- `frontend/src/game/GameManager.ts` - Main game controller
- `frontend/src/ecs/World.ts` - Deterministic simulation engine
- `frontend/src/rendering/GameRenderer.ts` - PixiJS rendering
- `frontend/src/ui/HUD.tsx` - Game UI overlay
- `backend/main.go` - API server (basic scaffold)

---

## 🐛 Troubleshooting

### "Port 5173 already in use"
Vite will automatically use 5174, 5175, etc. Check the terminal output.

### Game doesn't start
1. Check browser console (F12) for errors
2. Make sure all npm dependencies installed: `npm install`
3. Clear browser cache and reload

### Docker containers won't start
```bash
# Stop all containers
docker-compose down

# Remove volumes (fresh start)
docker-compose down -v

# Rebuild and start
docker-compose up --build
```

### Can't see enemies
Click "Start Game" button to begin spawning waves.

---

## 📚 More Info

- **Full README**: See `README.md`
- **Project Status**: See `PROJECT_STATUS.md`
- **Game Design**: See `Game_Design_Document.md`

---

## 🎯 What's Playable Right Now

✅ Place towers at build spots  
✅ Towers automatically attack enemies  
✅ Enemies follow path and spawn in waves  
✅ Earn gold by defeating enemies  
✅ Lives decrease when enemies leak  
✅ Score tracking  
✅ Wave progression (10 waves total)  
✅ Game over screen when lives reach zero  

---

## 🚀 Next Steps

After you've played the game:

1. **Check the code** - Browse `frontend/src/` to see how it works
2. **Run tests** - See `npm test` to verify ECS correctness
3. **Read status** - Check `PROJECT_STATUS.md` for what's next
4. **Modify & experiment** - Change tower stats in `GameManager.ts`

---

**Have fun defending the kingdom! 🏰**







