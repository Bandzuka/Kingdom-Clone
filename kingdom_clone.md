## ⚙️ Technology Stack (separate builds)

### Frontend (Game Client)
- **Framework:** React + Vite  
  *Fast dev cycle, modular build, optimized bundles for web deployment.*
- **Rendering:** PixiJS (WebGL 2D)  
  *Handles sprites, particles, and effects efficiently without needing a full 3D engine.*
- **State Management:** Redux Toolkit  
  *Deterministic state handling, useful for debugging and replay.*
- **Simulation Core:** TypeScript ECS module (separate package inside frontend repo)  
  *Game logic runs client‑side, deterministic tick loop.*
- **Audio:** Howler.js  
  *Cross‑browser audio playback with mixing and effects.*
- **Testing:** Vitest + Playwright  
  *Unit tests for simulation, E2E for browser interactions.*

### Backend (Go Services)
- **Framework:** Go Fiber (or Echo)  
  *Lightweight, performant HTTP framework with middleware ecosystem.*
- **Real‑time:** Gorilla/WebSocket  
  *Stable WebSocket support for leaderboards, live events.*
- **Database:** PostgreSQL  
  *Relational integrity for users, runs, inventories, leaderboards.*
- **Cache/Queue:** Redis  
  *Hot leaderboard data, session tokens, async jobs.*
- **Auth:** JWT (short‑lived) + refresh tokens  
  *Stateless, secure, scalable.*
- **Telemetry:** OpenTelemetry + Prometheus + Grafana  
  *Traces, metrics, dashboards for observability.*
- **Deployment:** Docker images per build → Kubernetes/ECS  
  *Frontend served via CDN, backend scaled independently.*

---

## 🛠 Recommended Toolset
- **Frontend Dev Tools:** Vite, ESLint, Prettier, TypeScript strict mode  
- **Rendering Tools:** PixiJS, TexturePacker (spritesheets), Spine/DragonBones (optional skeletal animations)  
- **Backend Libraries:** Fiber/Echo, pgx/sqlc (typed queries), go‑redis, jose (JWT), zap (logging)  
- **Ops Tools:** Docker, Helm, Kubernetes, Prometheus, Grafana, OpenTelemetry Collector  
- **Security Tools:** OPA (policy checks), Trivy/Snyk (container scanning), rate limiting middleware  

---

## 📄 Technical Brief for Senior Programmer

### Game Description
- **Genre:** Fantasy tower defense (Kingdom Rush‑style).  
- **Core Loop:** Place towers, defeat waves, earn currency, upgrade, deploy hero skills, clear map.  
- **Modes:** Campaign, Endless, Challenges, Seasonal events.  
- **Progression:** Unlock towers/heroes, meta upgrades, cosmetics.

### Simulation Requirements
- **Tick Rate:** 30–60 ticks/sec fixed timestep.  
- **Determinism:** Seeded PRNG, fixed‑point math, replay logs.  
- **Collision/Pathing:** Precomputed paths, grid hash for AoE.  
- **ECS Components:** Position, Velocity, Health, Armor, Targeting, Cooldown, Aura, Projectile, SpawnSchedule.  
- **Event Log:** Inputs only, server can re‑simulate for validation.

### Rendering & UX
- **PixiJS Scene Graph:** Layers for background, towers, enemies, projectiles, VFX, UI.  
- **UI:** Tower radial menus, wave preview, hero skill bar, accessibility toggles.  
- **Assets:** Spritesheets, particle effects, audio via Howler.js.

### Backend Endpoints (Go)
- **Auth:** `/auth/login`, `/auth/refresh`, `/auth/logout`  
- **Profiles:** `/me` (GET/PATCH)  
- **Runs:** `/runs/start`, `/runs/finish`, `/runs/:id`  
- **Leaderboards:** `/leaderboards/:mode`, WebSocket `/leaderboards/live`  
- **Inventory:** `/inventory`, `/store`, `/inventory/purchase`  
- **Admin:** `/events/publish`, `/analytics/dau`, `/health`

### Data Model (PostgreSQL)
- `users(id, email, handle, created_at)`  
- `profiles(user_id, mmr, cosmetics, meta_upgrades)`  
- `runs(id, user_id, mode, seed, score, duration, finished_at, verified)`  
- `run_inputs(run_id, seq, payload_json, ts)`  
- `leaderboard(mode, user_id, score, rank, updated_at)`  
- `store_items(id, sku, type, price, meta_json)`  
- `economy_tx(id, user_id, type, amount, ref_id, ts)`

### Anti‑Cheat
- **Ranked validation:** Server re‑simulates runs.  
- **Client hardening:** Obfuscation, integrity checks.  
- **Rate limits:** Redis sliding window.

### Performance Targets
- **Frontend:** 60 FPS, <16 ms render budget.  
- **Backend:** p95 API <100 ms, WS scale to 50k concurrent.

---

## 🚀 Implementation Roadmap (separate repos)
1. **Frontend repo:** React + PixiJS scaffold, ECS simulation, UI overlays.  
2. **Backend repo:** Go Fiber API scaffold, PostgreSQL schema, Redis integration.  
3. **Integration:** WebSocket handshake, run start/finish flow, replay validation.  
4. **Gameplay:** Towers, enemies, waves, hero skills.  
5. **Live Ops:** Leaderboards, seasonal events, telemetry dashboards.  

---


