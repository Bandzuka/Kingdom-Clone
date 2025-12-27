# 🏰 Kingdom Clash Web

A fantasy tower defense game built with React, PixiJS, and Go. Inspired by Kingdom Rush, featuring deterministic gameplay, server-side validation, and competitive leaderboards.

## 🎮 Game Features

- **Strategic Tower Defense**: Place and upgrade towers (Archer, Mage, Artillery, Barracks)
- **Enemy Waves**: Face increasingly difficult waves of enemies (Grunts, Brutes, Flying units, Bosses)
- **Hero System**: Deploy heroes with special abilities
- **Deterministic Simulation**: 30 TPS fixed timestep with seeded RNG for fair competition
- **Leaderboards**: Compete globally with anti-cheat validation
- **Multiple Game Modes**: Campaign, Endless, Challenges

## 🛠️ Technology Stack

### Frontend
- **React** + **TypeScript** - UI framework with strict typing
- **Vite** - Fast development and optimized builds
- **PixiJS** - WebGL 2D rendering engine
- **Redux Toolkit** - State management
- **Vitest** - Unit testing

### Backend
- **Go 1.21+** - High-performance API server
- **Fiber** - Fast HTTP framework
- **PostgreSQL** - Relational database
- **Redis** - Caching and session management
- **Docker** - Containerization

### Architecture
- **ECS (Entity Component System)** - Deterministic game simulation
- **Monorepo** - Unified codebase structure
- **Client-Side Prediction** - Smooth gameplay with server validation

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Go 1.21+ (optional - Docker handles this)
- Docker & Docker Compose

### Development Setup

1. **Clone and Install**
   ```bash
   # Install frontend dependencies
   cd frontend
   npm install
   
   # Start development server
   npm run dev
   ```

2. **Run with Docker** (Full Stack)
   ```bash
   # Start all services (Frontend, Backend, PostgreSQL, Redis)
   docker-compose up
   ```

3. **Access the Game**
   - Frontend: http://localhost (or http://localhost:5173 in dev mode)
   - Backend API: http://localhost:3000
   - Health Check: http://localhost:3000/health

### Project Structure

```
kingdom-clash-web/
├── frontend/               # React + PixiJS game client
│   ├── src/
│   │   ├── ecs/           # Entity Component System
│   │   ├── game/          # Game logic (towers, enemies, systems)
│   │   ├── rendering/     # PixiJS renderer
│   │   ├── ui/            # React UI components
│   │   ├── store/         # Redux store
│   │   └── types/         # TypeScript type definitions
│   ├── Dockerfile
│   └── package.json
│
├── backend/               # Go API server
│   ├── migrations/        # Database migrations
│   ├── main.go           # API server entry point
│   ├── Dockerfile
│   └── go.mod
│
├── shared/               # Shared types/DTOs
│   └── types.ts
│
└── docker-compose.yml    # Docker orchestration
```

## 🎯 Development Roadmap

### ✅ Phase 0: Infrastructure (CURRENT)
- [x] Monorepo structure
- [x] Frontend: Vite + React + TypeScript
- [x] Backend: Go + Fiber
- [x] Docker configuration
- [x] Database schema

### 🔄 Phase 1: Core Simulation
- [x] ECS framework
- [x] Deterministic tick loop (30 TPS)
- [ ] Pathfinding and spatial partitioning
- [ ] Collision detection

### 📝 Phase 2: Backend Services
- [ ] JWT Authentication
- [ ] User profiles and persistence
- [ ] WebSocket hub for real-time events

### 🎨 Phase 3: Rendering & UI
- [x] PixiJS integration with layers
- [x] Basic sprite rendering
- [x] React HUD (Gold, Lives, Wave Progress)
- [x] Tower build menu

### ⚔️ Phase 4: Gameplay
- [ ] Tower combat systems (Archer, Mage, Artillery)
- [ ] Enemy AI and behaviors
- [ ] Combat calculations (damage, armor)
- [ ] Wave spawning system

### 🛡️ Phase 5: Validation
- [ ] Server-side replay validation
- [ ] Anti-cheat system
- [ ] Leaderboard integration

### 🚀 Phase 6: Launch
- [ ] Production deployment
- [ ] CDN for assets
- [ ] Performance optimization
- [ ] End-to-end testing

## 🎮 How to Play

1. **Start Game**: Click "Start Game" button
2. **Place Towers**: Click on green build spots to open tower menu
3. **Select Tower**: Choose tower type based on your strategy:
   - 🏹 **Archer**: Fast single-target damage (50 gold)
   - 🔮 **Mage**: High damage, ignores armor (75 gold)
   - 💣 **Artillery**: Area-of-effect splash (100 gold)
   - ⚔️ **Barracks**: Spawns blocking units (60 gold)
4. **Survive Waves**: Prevent enemies from reaching the end
5. **Earn Gold**: Defeat enemies to earn gold for more towers
6. **Win**: Clear all waves without losing all lives

## 🧪 Testing

```bash
# Frontend unit tests
cd frontend
npm run test

# Run tests in UI mode
npm run test:ui
```

## 📊 Performance Targets

- **Frontend**: 60 FPS, <16ms frame budget
- **Backend**: p95 API response <100ms
- **WebSocket**: Support 50k concurrent connections
- **Simulation**: Deterministic 30 TPS with consistent timing

## 🔒 Security

- JWT authentication with refresh tokens
- Server-side replay validation for leaderboards
- Seeded RNG for deterministic gameplay
- Rate limiting on API endpoints

## 📝 License

This project is for educational and portfolio purposes.

## 👤 Author

Built as a Kingdom Rush-inspired tower defense game clone.

---

**Status**: 🚧 Active Development - MVP Phase







