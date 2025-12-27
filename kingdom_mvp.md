This granular implementation plan for **Kingdom Clash Web** is structured into distinct phases, moving from infrastructure to a playable Minimum Viable Product (MVP). It follows the deterministic ECS architecture and Go/React stack outlined in your technical brief.

---

## 🏗️ P00: Technology Stack & Infrastructure

*Goal: Establish the mono-repo/poly-repo structure and CI/CD foundations.*

* **P00.1: Repository Setup**
* Initialize Frontend: Vite + React + TypeScript (Strict Mode).
* Initialize Backend: Go (1.21+) with Fiber/Echo.
* Setup Shared Types: Create a shared schema or documentation for DTOs (Data Transfer Objects).


* **P00.2: Containerization & DevOps**
* Create `Dockerfile` for Go services and `nginx` frontend container.
* Setup `docker-compose.yml` for local dev (Postgres, Redis, Backend).
* Initialize Migrations: Setup `golang-migrate` or `sqlc` for Postgres schema.


* **P00.3: Observability Baseline**
* Configure Zap logger (Go) and OpenTelemetry hooks.
* Basic Prometheus/Grafana dashboard for CPU/Memory.



---

## 🕹️ P01: Simulation Core (The "Brain")

*Goal: A headless, deterministic game engine that runs the same on Client and Server.*

* **P01.1: ECS Framework**
* Implement Entity Manager and Component stores (Position, Health, Velocity).
* **Test:** Unit test to ensure entities are recycled correctly.


* **P01.2: Deterministic Loop**
* Create a fixed-timestep ticker (30 TPS).
* Implement seeded PRNG for critical hits and spawns.


* **P01.3: Movement & Collision**
* Implement Path-following system for enemies.
* Implement Grid-Hash for spatial partitioning (fast AoE/Targeting lookup).
* **Test:** Verification that a specific seed produces identical movement results every time.



---

## 🔌 P02: Backend Services & Auth

*Goal: User persistence and secure communication.*

* **P02.1: Identity Management**
* Implement `/auth/login` and `/auth/register` with JWT.
* Setup refresh token rotation in Redis.


* **P02.2: Profile & State**
* CRUD for `profiles` (Gold, Meta-upgrades).
* PostgreSQL schema deployment for `users` and `runs`.


* **P02.3: WebSocket Handshake**
* Implement Gorilla/WebSocket hub for real-time events.
* **Test:** Load test with `k6` to confirm 1,000 concurrent connections.



---

## 🎨 P03: Frontend Rendering & UI

*Goal: Visualizing the simulation.*

* **P03.1: PixiJS Integration**
* Setup Stage, Viewport, and Layering (BG, Y-sorted units, UI).
* Implement Sprite Sheet loader using TexturePacker exports.


* **P03.2: Input & Interaction**
* Implement "Build Spot" click detection.
* Radial Menu for Tower selection.


* **P03.3: HUD Systems**
* React-based HUD for Gold, Lives, and Wave Progress.
* Bridge Redux Toolkit to the ECS loop for UI updates.



---

## ⚔️ P04: MVP Gameplay (The Vertical Slice)

*Goal: One map, three towers, three enemy types, win/loss condition.*

* **P04.1: Tower Logic**
* Implement Archer (Single Target) and Mage (Armor Piercing).
* **Test:** Unit test targeting logic (nearest vs. strongest).


* **P04.2: Enemy Waves**
* Implement Grunts (Basic) and Brutes (High HP).
* Basic Spawner system using `SpawnSchedule` component.


* **P04.3: Combat & Economy**
* Damage calculation system (including Armor reduction).
* Gold reward on unit death.
* **Test:** Ensure gold balance doesn't go negative on rapid clicks.



---

## 🛡️ P05: Validation & Anti-Cheat (MVP Hardening)

*Goal: Ensure the integrity of the leaderboard.*

* **P05.1: Run Submission**
* Endpoint `/runs/finish` receiving an Input Log (Sequence of timestamps + actions).


* **P05.2: Server-Side Re-simulation**
* Go-based worker that runs the TypeScript logic (via a JS runtime like `go-jaeger` or a sidecar) or a Go-port of the ECS logic to verify the score.
* **Test:** Submit a modified "cheat" log and ensure the server marks it as `verified: false`.



---

## 🚀 P06: Deployment & Launch Prep

*Goal: Publicly accessible MVP.*

* **P06.1: Production Build**
* Optimize PixiJS bundles.
* Setup CDN (Cloudfront/Cloudflare) for frontend assets.


* **P06.2: Final E2E Suite**
* Playwright script: Login -> Start Run -> Build 2 Towers -> Clear Wave 1 -> Check Gold.



---

### **Summary of MVP Features**

| Category | Included in MVP |
| --- | --- |
| **Towers** | Archer, Mage, Artillery (Basic) |
| **Enemies** | Grunt, Brute |
| **Hero** | 1 Hero (Basic movement + 1 Skill) |
| **Systems** | Auth, Save/Load, Deterministic Replay, Basic Leaderboard |

