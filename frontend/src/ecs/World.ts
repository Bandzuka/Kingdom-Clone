// World - Main ECS container with deterministic tick loop

import { EntityManager } from './Entity';

export interface System {
  name: string;
  update(world: World, deltaTime: number): void;
  priority?: number; // Lower numbers run first
}

export class World {
  public entityManager: EntityManager;
  private systems: System[] = [];
  private isRunning = false;
  private tickRate = 30; // 30 ticks per second
  private fixedDeltaTime = 1000 / this.tickRate; // in milliseconds
  private accumulator = 0;
  private lastTickTime = 0;
  private currentTick = 0;
  private timeScale = 1; // Speed multiplier (1 = normal, 2 = 2x speed)

  // Deterministic RNG
  private seed: number;
  private rngState: number;

  constructor(seed: number = Date.now()) {
    this.entityManager = new EntityManager();
    this.seed = seed;
    this.rngState = seed;
  }

  /**
   * Seeded random number generator for determinism
   */
  random(): number {
    // Simple LCG (Linear Congruential Generator)
    this.rngState = (this.rngState * 1664525 + 1013904223) % 4294967296;
    return this.rngState / 4294967296;
  }

  /**
   * Random integer between min (inclusive) and max (exclusive)
   */
  randomInt(min: number, max: number): number {
    return Math.floor(this.random() * (max - min)) + min;
  }

  /**
   * Reset RNG to initial seed
   */
  resetRNG(): void {
    this.rngState = this.seed;
  }

  /**
   * Add a system to the world
   */
  addSystem(system: System): void {
    this.systems.push(system);
    // Sort by priority (lower numbers first)
    this.systems.sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));
  }

  /**
   * Remove a system from the world
   */
  removeSystem(systemName: string): void {
    this.systems = this.systems.filter(s => s.name !== systemName);
  }

  /**
   * Start the game loop
   */
  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTickTime = performance.now();
    this.tick();
  }

  /**
   * Stop the game loop
   */
  stop(): void {
    this.isRunning = false;
  }

  /**
   * Set time scale (game speed multiplier)
   */
  setTimeScale(scale: number): void {
    this.timeScale = scale;
  }

  /**
   * Get current time scale
   */
  getTimeScale(): number {
    return this.timeScale;
  }

  /**
   * Main tick loop with fixed timestep
   */
  private tick = (): void => {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const frameTime = currentTime - this.lastTickTime;
    this.lastTickTime = currentTime;

    // Accumulate time with time scale
    this.accumulator += frameTime * this.timeScale;

    // Process fixed timesteps
    while (this.accumulator >= this.fixedDeltaTime) {
      this.update(this.fixedDeltaTime);
      this.accumulator -= this.fixedDeltaTime;
      this.currentTick++;
    }

    // Continue loop
    requestAnimationFrame(this.tick);
  };

  /**
   * Update all systems
   */
  private update(deltaTime: number): void {
    for (const system of this.systems) {
      system.update(this, deltaTime);
    }
  }

  /**
   * Get current tick number
   */
  getTick(): number {
    return this.currentTick;
  }

  /**
   * Get fixed delta time (for calculations)
   */
  getDeltaTime(): number {
    return this.fixedDeltaTime / 1000; // Convert to seconds
  }

  /**
   * Clear the world
   */
  clear(): void {
    this.stop();
    this.entityManager.clear();
    this.currentTick = 0;
    this.accumulator = 0;
    this.resetRNG();
  }
}

