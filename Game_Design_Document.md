# 🏰 Kingdom Clash Web: Game Design Document

## 1. Game Overview
* **Working Title:** Kingdom Clash Web
* **Genre:** Fantasy Tower Defense
* **Platform:** Web Browser (Desktop/Laptop)
* **Target Audience:** Strategy gamers and casual players (Ages 12+)
* **Core Concept:** Defend paths against waves of enemies by building/upgrading towers, deploying heroes, and using special abilities.

---

## 2. Gameplay Mechanics

### 🔄 Core Loop
1.  **Place towers** at designated build spots.
2.  **Defeat waves** of enemies.
3.  **Earn gold** and resources.
4.  **Upgrade** towers and heroes.
5.  **Survive** until all waves are cleared.

### 🏗️ Towers
* **Archer Tower:** Fast, single-target damage; upgrades add multi-shot and critical hits.
* **Mage Tower:** High damage, ignores armor; upgrades add debuffs (slow, weaken).
* **Artillery Tower:** Area-of-effect (AoE) splash damage; upgrades add burning ground.
* **Barracks:** Spawns melee units to block enemies; upgrades add stronger soldiers.

### 🦸 Heroes & Enemies
* **Heroes:** Player-controlled units with passive auras, active skills (dash, stun, heal), and ultimate abilities.
* **Enemies:**
    * **Grunts:** Low HP, fast spawn.
    * **Brutes:** High HP, arrow-resistant.
    * **Flying Units:** Require ranged towers.
    * **Casters:** Buff allies and summon minions.
    * **Bosses:** Multi-phase fights with unique mechanics.

### 📈 Progression & Economy
* **Gold:** Earned per kill/wave bonus; spent on mid-game towers and upgrades.
* **Meta Currency:** Permanent upgrades across the campaign.
* **Modes:** Campaign (sequential maps), Challenges (mutators), and Endless Mode (leaderboard focus).

---

## 3. Technical Stack

### 💻 Frontend (Game Client)
* **Framework:** React + Vite
* **Rendering:** PixiJS (WebGL 2D)
* **Simulation:** TypeScript ECS (Entity Component System) with a deterministic tick loop.
* **Audio:** Howler.js
* **Testing:** Vitest (Unit) + Playwright (E2E)

### 🖥️ Backend (Go Services)
* **Language:** Go (Fiber/Echo frameworks)
* **Database:** PostgreSQL (Relational integrity)
* **Cache/Queue:** Redis (Session/Leaderboard data)
* **Real-time:** Gorilla/WebSocket
* **Auth:** JWT + Refresh tokens
* **Ops:** OpenTelemetry, Prometheus, Grafana, Docker, and Kubernetes.

---

## 4. Implementation Roadmap (P-Phases)

### **P00: Infrastructure & Scaffolding**
* Setup React + Vite project and PixiJS integration.
* Initialize Go Fiber/Echo API and PostgreSQL schema.
* Containerize services with Docker.

### **P01: Simulation & Core Logic**
* Implement ECS architecture and deterministic tick loop.
* Develop enemy spawning and pathfinding visualization.
* Create tower placement UI and basic interaction.

### **P02: Backend & Integration**
* Implement JWT Authentication and WebSocket handshake.
* Setup run lifecycle (start/finish flow) and replay log storage.
* Integrate frontend simulation with backend validation.

### **P03: Gameplay Content**
* Implement tower classes (Archer, Mage, Artillery, Barracks).
* Develop hero abilities, cooldowns, and progression systems.
* Integrate UI wave telegraphing and economy transactions.

### **P04: Live Ops & Hardening**
* Develop leaderboards and seasonal event APIs.
* Implement anti-cheat (server-side re-simulation).
* Setup telemetry dashboards for live monitoring.

---

## 5. Testing Strategy

### 🧪 Unit Test Examples
* **Targeting:** Ensure towers select the nearest enemy within range.
* **Mage Debuff:** Verify the slow effect applies correctly to targets.
* **Economy:** Confirm system correctly deducts gold for builds and adds gold for kills.
* **Determinism:** Replay validation must detect desyncs between client and server.

### 🛡️ Security & Performance
* **Anti-Cheat:** Seeded RNG and server-side run validation.
* **Performance:** Target 60 FPS (<16ms budget) and support 50k concurrent WebSockets.
* **Load Testing:** Use k6 for backend scalability testing.

---

## 6. Victory & Failure Conditions
* **Victory:** Survive all defined waves for the level.
* **Failure:** Too many enemies leak through the path (Life pool reaches zero).
* **Scoring:** Calculated based on kills, waves cleared, lives remaining, and difficulty multipliers.

\n



