// Game Manager - Orchestrates the game systems

import { World } from '../ecs/World';
import { GameRenderer } from '../rendering/GameRenderer';
import type { EntityId, PositionComponent, PathFollowingComponent, EnemyComponent, TargetingComponent, DamageComponent, AlliedUnitComponent, SlowEffectComponent, HealthComponent } from '../types';
import { store } from '../store';
import { addGold, loseLife, nextWave, addScore } from '../store/gameSlice';
import { TargetingSystem } from '../ecs/systems/TargetingSystem';
import { CombatSystem } from '../ecs/systems/CombatSystem';

export class GameManager {
  private world: World;
  private renderer: GameRenderer;
  private animationFrameId: number | null = null;
  
  // Game data
  private gamePath: Array<{ x: number; y: number }> = [];
  private buildSpots: Array<{ x: number; y: number }> = [];
  private currentWaveEntities: EntityId[] = [];
  
  // Track game state
  private hasStarted = false;
  private spawnTimers: number[] = [];
  private goldGenerationInterval: number | null = null;
  private barracksUnitsSpawned: Map<EntityId, number> = new Map(); // Track units spawned per barracks
  private lastTargetDistances: Map<string, number> = new Map(); // Track enemy distances for passing damage

  constructor(canvas: HTMLCanvasElement) {
    this.world = new World(Date.now());
    this.renderer = new GameRenderer(canvas);
    
    // Add game systems
    this.setupSystems();
    
    // Wait for renderer to initialize, then setup level and start rendering
    this.renderer.waitForInit().then(async () => {
      // Initialize game data AFTER renderer is ready
      await this.initializeLevel();
      
      // Start render loop
      this.startRenderLoop();
    });
  }

  /**
   * Initialize the level with path and build spots
   */
  private async initializeLevel(): Promise<void> {
    const currentLevel = store.getState().game.currentLevel;
    console.log(`🗺️ Loading Level ${currentLevel}...`);
    
    // Load tiled background first
    await this.renderer.loadTiledBackground(currentLevel);
    
    switch (currentLevel) {
      case 1:
        this.loadLevel1();
        console.log('✅ Level 1: Winding Path loaded');
        break;
      case 2:
        this.loadLevel2();
        console.log('✅ Level 2: Zigzag Maze loaded');
        break;
      case 3:
        this.loadLevel3();
        console.log('✅ Level 3: Dual Convergence loaded');
        break;
      default:
        this.loadLevel1();
        console.log('⚠️ Unknown level, defaulting to Level 1');
    }
    
    // Draw road tiles (or fall back to procedural path)
    if (currentLevel === 3 && (this as any).secondaryPath) {
      // For level 3, draw both paths at once
      await this.renderer.drawRoadTiles(currentLevel, [this.gamePath, (this as any).secondaryPath]);
      this.renderer.drawPath([this.gamePath, (this as any).secondaryPath]);
      console.log('✅ Dual spawn paths drawn for Level 3');
    } else {
      // For other levels, draw single path
      await this.renderer.drawRoadTiles(currentLevel, this.gamePath);
      this.renderer.drawPath(this.gamePath);
    }
    
    this.renderer.drawBuildSpots(this.buildSpots);
    console.log(`✅ Map initialized with ${this.buildSpots.length} build spots`);
    
    // Add decorations after path is drawn (to avoid placing decorations on path)
    const pathsForDecorations = currentLevel === 3 && (this as any).secondaryPath
      ? [this.gamePath, (this as any).secondaryPath]
      : this.gamePath;
    await this.renderer.addDecorations(currentLevel, pathsForDecorations, this.buildSpots);
  }

  /**
   * Add decorative elements to the level (OLD PROCEDURAL METHOD - NOT USED)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private addDecorations(level: number): void {
    const decorations: Array<{ type: 'tree' | 'house' | 'castle'; x: number; y: number; size?: number }> = [];
    
    if (level === 1) {
      // Level 1 decorations
      // Trees scattered around
      decorations.push(
        { type: 'tree', x: 80, y: 150, size: 1.2 },
        { type: 'tree', x: 150, y: 120, size: 0.9 },
        { type: 'tree', x: 200, y: 90, size: 1.1 },
        { type: 'tree', x: 100, y: 550, size: 1.3 },
        { type: 'tree', x: 180, y: 600, size: 1.0 },
        { type: 'tree', x: 320, y: 80, size: 0.8 },
        { type: 'tree', x: 400, y: 60, size: 1.1 },
        { type: 'tree', x: 500, y: 100, size: 0.9 },
        { type: 'tree', x: 350, y: 580, size: 1.2 },
        { type: 'tree', x: 450, y: 620, size: 1.0 },
        { type: 'tree', x: 700, y: 580, size: 1.1 },
        { type: 'tree', x: 800, y: 610, size: 0.9 },
        { type: 'tree', x: 950, y: 120, size: 1.2 },
        { type: 'tree', x: 1050, y: 100, size: 1.0 },
        { type: 'tree', x: 1150, y: 140, size: 1.1 }
      );
      
      // Small houses
      decorations.push(
        { type: 'house', x: 60, y: 500, size: 0.8 },
        { type: 'house', x: 250, y: 650, size: 0.9 },
        { type: 'house', x: 950, y: 550, size: 0.85 }
      );
      
      // Castle at finish
      decorations.push({ type: 'castle', x: 1260, y: 400 });
      
    } else if (level === 2) {
      // Level 2 decorations
      // More dense forest feel
      decorations.push(
        { type: 'tree', x: 70, y: 120, size: 1.1 },
        { type: 'tree', x: 140, y: 100, size: 1.3 },
        { type: 'tree', x: 220, y: 80, size: 0.9 },
        { type: 'tree', x: 90, y: 500, size: 1.2 },
        { type: 'tree', x: 170, y: 560, size: 1.0 },
        { type: 'tree', x: 250, y: 620, size: 1.1 },
        { type: 'tree', x: 650, y: 100, size: 0.9 },
        { type: 'tree', x: 750, y: 80, size: 1.2 },
        { type: 'tree', x: 850, y: 120, size: 1.0 },
        { type: 'tree', x: 550, y: 600, size: 1.1 },
        { type: 'tree', x: 670, y: 650, size: 0.9 },
        { type: 'tree', x: 1050, y: 120, size: 1.3 },
        { type: 'tree', x: 1150, y: 90, size: 1.0 }
      );
      
      // Village cluster
      decorations.push(
        { type: 'house', x: 80, y: 300, size: 0.9 },
        { type: 'house', x: 180, y: 320, size: 0.85 },
        { type: 'house', x: 900, y: 500, size: 0.9 },
        { type: 'house', x: 1000, y: 550, size: 0.8 }
      );
      
      // Castle at finish
      decorations.push({ type: 'castle', x: 1260, y: 560 });
      
    } else if (level === 3) {
      // Level 3 decorations - epic final level
      // Top area trees
      decorations.push(
        { type: 'tree', x: 80, y: 80, size: 1.0 },
        { type: 'tree', x: 160, y: 60, size: 1.2 },
        { type: 'tree', x: 240, y: 80, size: 0.9 },
        { type: 'tree', x: 320, y: 100, size: 1.1 }
      );
      
      // Bottom area trees
      decorations.push(
        { type: 'tree', x: 80, y: 680, size: 1.1 },
        { type: 'tree', x: 170, y: 700, size: 1.0 },
        { type: 'tree', x: 260, y: 690, size: 1.2 }
      );
      
      // Middle area trees (sparse for strategic visibility)
      decorations.push(
        { type: 'tree', x: 680, y: 200, size: 1.0 },
        { type: 'tree', x: 900, y: 200, size: 1.1 },
        { type: 'tree', x: 1100, y: 220, size: 0.9 },
        { type: 'tree', x: 920, y: 600, size: 1.0 },
        { type: 'tree', x: 1050, y: 620, size: 1.2 }
      );
      
      // Houses near spawn points
      decorations.push(
        { type: 'house', x: 100, y: 220, size: 0.8 },
        { type: 'house', x: 100, y: 620, size: 0.8 }
      );
      
      // Final castle at exit
      decorations.push({ type: 'castle', x: 1260, y: 310 });
    }
    
    this.renderer.drawDecorations(decorations);
  }

  /**
   * Level 1: Winding Path (Beginner)
   */
  private loadLevel1(): void {
    // Create a complex winding path with multiple curves and strategic choke points
    this.gamePath = [
      // Start from left
      { x: 30, y: 360 },
      { x: 120, y: 360 },
      
      // First curve up
      { x: 180, y: 320 },
      { x: 220, y: 260 },
      { x: 240, y: 200 },
      
      // Horizontal section (top)
      { x: 300, y: 180 },
      { x: 380, y: 170 },
      { x: 460, y: 180 },
      
      // S-curve down and up
      { x: 520, y: 240 },
      { x: 560, y: 320 },
      { x: 580, y: 400 },
      
      // Middle horizontal
      { x: 640, y: 440 },
      { x: 720, y: 450 },
      
      // Sharp curve up
      { x: 780, y: 400 },
      { x: 820, y: 330 },
      { x: 840, y: 260 },
      
      // Diagonal down-right
      { x: 900, y: 240 },
      { x: 960, y: 280 },
      { x: 1000, y: 340 },
      
      // Final stretch
      { x: 1060, y: 380 },
      { x: 1140, y: 400 },
      { x: 1220, y: 400 },
      { x: 1260, y: 400 },
    ];

    // Create more strategic build spots around the complex path
    this.buildSpots = [
      // Early game (left side)
      { x: 120, y: 260 },    // Above first curve
      { x: 160, y: 420 },    // Below start
      
      // Top section
      { x: 300, y: 100 },    // North of top path
      { x: 380, y: 250 },    // South of top path
      { x: 480, y: 110 },    // Far north
      
      // Middle S-curve area (most strategic)
      { x: 500, y: 360 },    // Center of S
      { x: 620, y: 320 },    // Between curves
      { x: 680, y: 520 },    // South of middle path
      
      // Upper right area
      { x: 760, y: 330 },    // Near sharp curve
      { x: 880, y: 180 },    // North side
      { x: 900, y: 340 },    // Center right
      
      // Final area
      { x: 1020, y: 260 },   // North of final stretch
      { x: 1100, y: 480 },   // South of exit
      { x: 1180, y: 320 },   // Near exit
    ];
  }

  /**
   * Level 2: Zigzag Maze (Intermediate)
   */
  private loadLevel2(): void {
    // More complex zigzag path with tighter curves
    this.gamePath = [
      // Start bottom-left
      { x: 50, y: 500 },
      { x: 150, y: 500 },
      
      // Zigzag up
      { x: 200, y: 450 },
      { x: 180, y: 380 },
      { x: 220, y: 320 },
      { x: 180, y: 260 },
      { x: 240, y: 200 },
      
      // Horizontal middle section
      { x: 350, y: 180 },
      { x: 480, y: 200 },
      { x: 600, y: 180 },
      
      // Zigzag down
      { x: 680, y: 240 },
      { x: 720, y: 320 },
      { x: 680, y: 400 },
      { x: 740, y: 470 },
      
      // Sharp turn to center
      { x: 820, y: 500 },
      { x: 900, y: 460 },
      { x: 960, y: 380 },
      
      // Final diagonal to exit
      { x: 1040, y: 320 },
      { x: 1120, y: 280 },
      { x: 1200, y: 260 },
      { x: 1260, y: 260 },
    ];

    // Strategic build spots for level 2 (more limited - harder!)
    this.buildSpots = [
      // Left zigzag area
      { x: 120, y: 400 },
      { x: 260, y: 320 },
      { x: 120, y: 240 },
      
      // Top middle section
      { x: 350, y: 120 },
      { x: 480, y: 280 },
      { x: 600, y: 120 },
      
      // Right zigzag area
      { x: 640, y: 320 },
      { x: 780, y: 380 },
      { x: 640, y: 480 },
      
      // Final area
      { x: 920, y: 540 },
      { x: 1000, y: 260 },
      { x: 1120, y: 380 },
    ];
  }

  /**
   * Level 3: Serpentine Dual Path (Final Challenge)
   */
  private loadLevel3(): void {
    // MAIN SERPENTINE PATH - Top spawn point
    this.gamePath = [
      // Top entry
      { x: 50, y: 150 },
      { x: 120, y: 150 },
      { x: 180, y: 170 },
      { x: 220, y: 210 },
      
      // First snake down
      { x: 240, y: 270 },
      { x: 240, y: 330 },
      
      // Snake right
      { x: 280, y: 360 },
      { x: 340, y: 370 },
      { x: 400, y: 370 },
      
      // Convergence point (where both paths meet)
      { x: 480, y: 370 },
      
      // MERGED PATH continues
      { x: 560, y: 370 },
      { x: 620, y: 360 },
      { x: 680, y: 340 },
      
      // Snake down
      { x: 720, y: 380 },
      { x: 740, y: 440 },
      { x: 740, y: 500 },
      
      // Snake right
      { x: 780, y: 530 },
      { x: 840, y: 540 },
      { x: 900, y: 530 },
      
      // Snake up
      { x: 940, y: 490 },
      { x: 960, y: 430 },
      { x: 960, y: 370 },
      
      // Final to exit
      { x: 1000, y: 340 },
      { x: 1060, y: 320 },
      { x: 1140, y: 310 },
      { x: 1220, y: 310 },
      { x: 1260, y: 310 },
    ];
    
    // SECOND SPAWN PATH - Bottom entry that merges
    const secondPath = [
      { x: 50, y: 550 },
      { x: 120, y: 540 },
      { x: 180, y: 520 },
      { x: 240, y: 490 },
      
      // Snake up to converge
      { x: 280, y: 450 },
      { x: 320, y: 410 },
      { x: 380, y: 385 },
      { x: 440, y: 375 },
      
      // Merge point - must match main path convergence
      { x: 480, y: 370 },
    ];
    
    // Store second path for dual spawning
    (this as any).secondaryPath = secondPath;
    
    // Build spots - clean and strategic positions
    this.buildSpots = [
      // Top path coverage
      { x: 260, y: 140 },   // Above top path curve
      
      // Bottom path coverage
      { x: 120, y: 640 },   // Far below bottom entrance
      
      // Convergence zone - most critical area
      { x: 480, y: 260 },   // North of convergence
      { x: 580, y: 320 },   // East of convergence (above)
      { x: 480, y: 480 },   // South of convergence
      { x: 580, y: 440 },   // East of convergence (below)
      
      // Merged path coverage
      { x: 700, y: 260 },   // North of merged path
      { x: 820, y: 460 },   // South of merged path
      
      // Final stretch
      { x: 880, y: 320 },   // North side
      { x: 1020, y: 260 },  // North side
      { x: 1000, y: 480 },  // South side
      { x: 1140, y: 400 },  // South side near exit
    ];
  }

  /**
   * Setup game systems
   */
  private setupSystems(): void {
    // Add targeting and combat systems
    this.world.addSystem(new TargetingSystem());
    this.world.addSystem(new CombatSystem());

    // Slow effect system - decrements slow debuff durations
    this.world.addSystem({
      name: 'slowEffect',
      priority: 0.5,
      update: (world) => {
        const slowedEntities = world.entityManager.getEntitiesWithComponents('slowEffect');
        
        for (const entityId of slowedEntities) {
          const slowEffect = world.entityManager.getComponent<SlowEffectComponent>(entityId, 'slowEffect');
          if (!slowEffect) continue;
          
          slowEffect.remainingTicks--;
          
          // Remove slow effect when expired
          if (slowEffect.remainingTicks <= 0) {
            world.entityManager.removeComponent(entityId, 'slowEffect');
          }
        }
      },
    });

    // Movement system for enemies on paths
    this.world.addSystem({
      name: 'movement',
      priority: 1,
      update: (world) => {
        const entities = world.entityManager.getEntitiesWithComponents('position', 'pathFollowing');
        const enemyPaths = (world.entityManager as any)._enemyPaths || new Map();
        
        for (const entityId of entities) {
          const position = world.entityManager.getComponent<PositionComponent>(entityId, 'position');
          const pathFollowing = world.entityManager.getComponent<PathFollowingComponent>(entityId, 'pathFollowing');
          
          if (!position || !pathFollowing) continue;
          
          // Get path for this enemy (either secondary path or main path)
          let currentPath = enemyPaths.get(entityId) || this.gamePath;
          
          // Check if enemy should switch to main path (at convergence)
          const currentLevel = store.getState().game.currentLevel;
          if (currentLevel === 3 && currentPath !== this.gamePath && currentPath.length > 0) {
            // Check if reached convergence point (last point of secondary path)
            const convergenceIndex = currentPath.length - 1;
            if (pathFollowing.pathIndex >= convergenceIndex) {
              // Switch to main path at convergence point
              currentPath = this.gamePath;
              enemyPaths.set(entityId, currentPath);
              // Find convergence point index in main path (480, 370)
              pathFollowing.pathIndex = 9; // Index of convergence in main path
            }
          }
          
          // Get current target waypoint
          if (pathFollowing.pathIndex >= currentPath.length) {
            // Reached end of path - enemy leaked
            this.handleEnemyLeak(entityId);
            continue;
          }
          
          const target = currentPath[pathFollowing.pathIndex];
          const dx = target.x - position.x;
          const dy = target.y - position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Move towards target
          if (distance < 5) {
            // Reached waypoint, move to next
            pathFollowing.pathIndex++;
          } else {
            // Calculate move speed with slow effects
            let moveSpeed = pathFollowing.speed * world.getDeltaTime();
            
            // Check if entity is slowed
            const slowEffect = world.entityManager.getComponent<SlowEffectComponent>(entityId, 'slowEffect');
            if (slowEffect) {
              moveSpeed *= (1 - slowEffect.slowAmount); // Reduce speed by slow amount
            }
            
            position.x += (dx / distance) * moveSpeed;
            position.y += (dy / distance) * moveSpeed;
          }
        }
      },
    });

    // Allied unit patrol and block system
    this.world.addSystem({
      name: 'alliedPursuit',
      priority: 1.5,
      update: (world) => {
        const alliedUnits = world.entityManager.getEntitiesWithComponents('position', 'allied', 'targeting');
        const enemies = world.entityManager.getEntitiesWithComponents('position', 'enemy', 'health');
        
        for (const unitId of alliedUnits) {
          const position = world.entityManager.getComponent<PositionComponent>(unitId, 'position');
          const targeting = world.entityManager.getComponent<TargetingComponent>(unitId, 'targeting');
          
          if (!position || !targeting) continue;
          
          // Check if current target is still valid
          const currentTargetValid = targeting.targetId !== null && 
            world.entityManager.hasComponent(targeting.targetId, 'health');
          
          if (currentTargetValid && targeting.targetId !== null) {
            // Stick with current target - block and fight it
            const targetPos = world.entityManager.getComponent<PositionComponent>(targeting.targetId, 'position');
            
            if (targetPos) {
              const dx = targetPos.x - position.x;
              const dy = targetPos.y - position.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              // Stay close to block the enemy (within 50px)
              if (distance > 50) {
                const moveSpeed = 40 * world.getDeltaTime(); // Fast chase
                position.x += (dx / distance) * moveSpeed;
                position.y += (dy / distance) * moveSpeed;
              } else if (distance < 20) {
                // Too close, back up slightly to maintain blocking distance
                const moveSpeed = 10 * world.getDeltaTime();
                position.x -= (dx / distance) * moveSpeed;
                position.y -= (dy / distance) * moveSpeed;
              }
              // At blocking distance (20-50px), stay put
            }
          } else {
            // No valid target - patrol the path and find nearest enemy on path
            targeting.targetId = null;
            
            // Find nearest enemy on the path
            let nearestEnemy: EntityId | null = null;
            let nearestDistance = Infinity;
            
            for (const enemyId of enemies) {
              const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
              if (!enemyPos) continue;
              
              const dx = enemyPos.x - position.x;
              const dy = enemyPos.y - position.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              
              // Only target enemies within 200px
              if (distance < 200 && distance < nearestDistance) {
                nearestDistance = distance;
                nearestEnemy = enemyId;
              }
            }
            
            if (nearestEnemy) {
              // Found an enemy - engage!
              targeting.targetId = nearestEnemy;
            } else {
              // No enemies nearby - stay on path
              const nearestPathPoint = this.findNearestPathPoint(position.x, position.y);
              if (nearestPathPoint) {
                const dx = nearestPathPoint.x - position.x;
                const dy = nearestPathPoint.y - position.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Move towards path if far away
                if (distance > 40) {
                  const moveSpeed = 20 * world.getDeltaTime();
                  position.x += (dx / distance) * moveSpeed;
                  position.y += (dy / distance) * moveSpeed;
                }
              }
            }
          }
        }
      },
    });

    // Allied melee combat system
    this.world.addSystem({
      name: 'alliedMeleeCombat',
      priority: 2,
      update: (world) => {
        const alliedUnits = world.entityManager.getEntitiesWithComponents('position', 'allied', 'targeting', 'damage');
        const currentTime = world.getTick();
        
        for (const unitId of alliedUnits) {
          const position = world.entityManager.getComponent<PositionComponent>(unitId, 'position');
          const targeting = world.entityManager.getComponent<TargetingComponent>(unitId, 'targeting');
          const damage = world.entityManager.getComponent<DamageComponent>(unitId, 'damage');
          
          if (!position || !targeting || !damage) continue;
          
          // If no target, skip
          if (!targeting.targetId) {
            continue;
          }
          
          const targetPos = world.entityManager.getComponent<PositionComponent>(targeting.targetId, 'position');
          const targetHealth = world.entityManager.getComponent<HealthComponent>(targeting.targetId, 'health');
          
          if (!targetPos || !targetHealth) {
            targeting.targetId = null;
            continue;
          }
          
          const dx = targetPos.x - position.x;
          const dy = targetPos.y - position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Check if can attack (cooldown)
          const timeSinceLastAttack = currentTime - damage.lastAttackTime;
          const attackCooldown = 1000 / damage.attackSpeed;
          
          if (timeSinceLastAttack < attackCooldown / 30) continue;
          
          // Melee attack - must be very close (within 40 pixels)
          if (distance <= 40) {
            // Deal direct melee damage
            const actualDamage = Math.max(1, damage.damage - (targetHealth.armor || 0));
            targetHealth.current = Math.max(0, targetHealth.current - actualDamage);
            damage.lastAttackTime = currentTime;
            console.log(`⚔️ Allied unit melee attack: ${actualDamage} damage`);
          }
          
          // Check if enemy is moving away (passing by)
          // If enemy was close but is now moving away, deal 20% max HP damage
          const distanceKey = `${unitId}-${targeting.targetId}`;
          const lastDistance = this.lastTargetDistances.get(distanceKey);
          
          if (lastDistance !== undefined && lastDistance <= 50 && distance > 60) {
            // Enemy passed by! Deal 20% of max HP as damage
            const passingDamage = Math.floor(targetHealth.max * 0.2);
            targetHealth.current = Math.max(0, targetHealth.current - passingDamage);
            console.log(`💥 Enemy passed allied unit! Dealt ${passingDamage} damage (20% max HP)`);
            // Clear the distance so we don't trigger this multiple times
            this.lastTargetDistances.delete(distanceKey);
          } else {
            // Store distance for next frame
            this.lastTargetDistances.set(distanceKey, distance);
          }
        }
      },
    });

    // Enemy counter-attack system - enemies damage nearby allied units
    this.world.addSystem({
      name: 'enemyCounterAttack',
      priority: 2.5,
      update: (world) => {
        const enemies = world.entityManager.getEntitiesWithComponents('position', 'enemy', 'health');
        const alliedUnits = world.entityManager.getEntitiesWithComponents('position', 'allied', 'health');
        const currentTime = world.getTick();
        
        for (const enemyId of enemies) {
          const enemyPos = world.entityManager.getComponent<PositionComponent>(enemyId, 'position');
          if (!enemyPos) continue;
          
          // Find nearby allied units (within 50 pixels)
          for (const alliedId of alliedUnits) {
            const alliedPos = world.entityManager.getComponent<PositionComponent>(alliedId, 'position');
            const alliedHealth = world.entityManager.getComponent<HealthComponent>(alliedId, 'health');
            
            if (!alliedPos || !alliedHealth) continue;
            
            const dx = alliedPos.x - enemyPos.x;
            const dy = alliedPos.y - enemyPos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // If enemy is in melee range of allied unit, counter-attack
            if (distance <= 50) {
              // Use enemy data to track last attack time on this specific allied unit
              const attackKey = `enemy-${enemyId}-allied-${alliedId}`;
              const lastAttackTime = (this as any)[`_${attackKey}`] || 0;
              const timeSinceLastAttack = currentTime - lastAttackTime;
              
              // Enemies attack every 1.5 seconds (slower than allied units)
              if (timeSinceLastAttack >= 45) { // 45 ticks at 30 TPS = 1.5 seconds
                // Enemy deals damage based on its type
                const enemy = world.entityManager.getComponent<EnemyComponent>(enemyId, 'enemy');
                let enemyDamage = 5; // Default grunt damage
                
                if (enemy?.enemyType === 'brute') {
                  enemyDamage = 12; // Brutes hit harder
                }
                
                const actualDamage = Math.max(1, enemyDamage - (alliedHealth.armor || 0));
                alliedHealth.current = Math.max(0, alliedHealth.current - actualDamage);
                (this as any)[`_${attackKey}`] = currentTime;
                
                console.log(`🗡️ Enemy counter-attack: ${actualDamage} damage to allied unit`);
              }
            }
          }
        }
      },
    });

    // Health system (cleanup dead entities)
    this.world.addSystem({
      name: 'health',
      priority: 10,
      update: (world) => {
        const entities = world.entityManager.getEntitiesWithComponents('health');
        
        for (const entityId of entities) {
          const health = world.entityManager.getComponent<HealthComponent>(entityId, 'health');
          
          if (health && health.current <= 0) {
            this.handleEntityDeath(entityId);
          }
        }
      },
    });
  }

  /**
   * Start the render loop
   */
  private startRenderLoop = (): void => {
    const render = () => {
      this.renderer.render(this.world);
      this.animationFrameId = requestAnimationFrame(render);
    };
    render();
  };

  /**
   * Start the game simulation
   */
  startGame(): void {
    // Prevent multiple starts
    if (this.hasStarted) {
      console.log('Game already started, resuming instead');
      this.resumeGame();
      return;
    }
    
    console.log('Starting game for the first time');
    this.hasStarted = true;
    this.world.start();
    this.startGoldGeneration();
    this.spawnWave();
  }

  /**
   * Pause the game
   */
  pauseGame(): void {
    console.log('Pausing game');
    this.world.stop();
    
    // Clear all pending spawn timers
    for (const timer of this.spawnTimers) {
      clearTimeout(timer);
    }
    this.spawnTimers = [];
    
    // Stop gold generation
    this.stopGoldGeneration();
  }

  /**
   * Resume the game
   */
  resumeGame(): void {
    console.log('Resuming game');
    this.world.start();
    this.startGoldGeneration();
  }

  /**
   * Set game speed multiplier
   */
  setGameSpeed(speed: number): void {
    this.world.setTimeScale(speed);
    console.log(`Game speed set to ${speed}x`);
  }

  /**
   * Start passive gold generation (5 gold every 5 seconds)
   */
  private startGoldGeneration(): void {
    // Stop existing interval if any
    this.stopGoldGeneration();
    
    // Generate 5 gold every 5 seconds
    this.goldGenerationInterval = window.setInterval(() => {
      const state = store.getState().game;
      if (state.isPlaying && !state.isPaused) {
        store.dispatch(addGold(5));
        console.log('💰 Passive income: +5 gold');
      }
    }, 5000); // 5000ms = 5 seconds
    
    console.log('💰 Gold generation started: +5 gold every 5 seconds');
  }

  /**
   * Stop passive gold generation
   */
  private stopGoldGeneration(): void {
    if (this.goldGenerationInterval !== null) {
      clearInterval(this.goldGenerationInterval);
      this.goldGenerationInterval = null;
      console.log('💰 Gold generation stopped');
    }
  }

  /**
   * Spawn a wave of enemies
   */
  spawnWave(): void {
    const state = store.getState().game;
    const waveNumber = state.currentWave;
    
    // Safety check
    if (waveNumber > state.totalWaves) {
      console.log(`Cannot spawn wave ${waveNumber} - exceeds totalWaves (${state.totalWaves})`);
      return;
    }
    
    if (waveNumber === 0) {
      console.error('spawnWave called with currentWave = 0, this should not happen');
      return;
    }
    
    // Simple wave spawning (increases with wave number)
    const enemyCount = 5 + waveNumber * 2;
    
    console.log(`🌊 Spawning wave ${waveNumber}/${state.totalWaves} with ${enemyCount} enemies`);
    
    // Clear any previous spawn timers
    for (const timer of this.spawnTimers) {
      clearTimeout(timer);
    }
    this.spawnTimers = [];
    
    // Clear the current wave entities array to start fresh
    this.currentWaveEntities = [];
    console.log(`Cleared currentWaveEntities, starting fresh for wave ${waveNumber}`);
    
    // Spawn enemies with delay
    for (let i = 0; i < enemyCount; i++) {
      const timer = window.setTimeout(() => {
        if (store.getState().game.isPlaying && !store.getState().game.isPaused) {
          // Mix enemy types in later waves
          let enemyType: 'grunt' | 'brute' | 'swift' = 'grunt';
          
          if (waveNumber >= 3 && i % 3 === 0) {
            enemyType = 'brute'; // Every 3rd enemy is a brute from wave 3+
          } else if (waveNumber >= 2 && i % 5 === 0) {
            enemyType = 'swift'; // Every 5th enemy is swift from wave 2+
          }
          
          // For level 3, alternate between two spawn points
          const useSecondarySpawn = state.currentLevel === 3 && i % 2 === 1;
          this.spawnEnemy(enemyType, useSecondarySpawn);
        }
      }, i * 1000); // Spawn every second
      
      this.spawnTimers.push(timer);
    }
  }

  /**
   * Spawn an enemy
   */
  spawnEnemy(type: 'grunt' | 'brute' | 'swift', useSecondarySpawn: boolean = false): EntityId {
    const entityId = this.world.entityManager.createEntity();
    
    // For level 3, alternate between main and secondary spawn points
    const currentLevel = store.getState().game.currentLevel;
    const secondaryPath = (this as any).secondaryPath;
    let spawnPath = this.gamePath;
    
    if (currentLevel === 3 && useSecondarySpawn && secondaryPath) {
      // Use secondary path until convergence point
      spawnPath = secondaryPath;
    }
    
    // Add position component
    const startPos = spawnPath[0];
    this.world.entityManager.addComponent(entityId, {
      type: 'position',
      entityId,
      x: startPos.x,
      y: startPos.y,
    });

    // Add path following component with type-specific speed
    let speed = 50; // Default grunt speed
    
    if (type === 'swift') {
      speed = 90; // Swift enemies are MUCH faster
    } else if (type === 'brute') {
      speed = 35; // Brutes are slower
    }
    
    this.world.entityManager.addComponent(entityId, {
      type: 'pathFollowing',
      entityId,
      pathIndex: 0,
      speed,
    });
    
    // Store path reference for this enemy
    (this.world.entityManager as any)._enemyPaths = (this.world.entityManager as any)._enemyPaths || new Map();
    (this.world.entityManager as any)._enemyPaths.set(entityId, spawnPath);

    // Add health component with type-specific stats
    let health = 100;    // Grunt default
    let armor = 0;
    let goldReward = 10;
    
    if (type === 'brute') {
      health = 300;      // Tanky
      armor = 5;         // High armor
      goldReward = 25;   // High reward
    } else if (type === 'swift') {
      health = 60;       // Low HP
      armor = 0;         // No armor
      goldReward = 15;   // Medium reward
    }

    this.world.entityManager.addComponent(entityId, {
      type: 'health',
      entityId,
      current: health,
      max: health,
      armor,
    });

    // Add enemy component
    this.world.entityManager.addComponent<EnemyComponent>(entityId, {
      type: 'enemy',
      entityId,
      enemyType: type,
      goldReward,
    });

    this.currentWaveEntities.push(entityId);
    console.log(`Spawned ${type} enemy (ID: ${entityId}). Total in wave: ${this.currentWaveEntities.length}`);
    return entityId;
  }

  /**
   * Handle enemy reaching the end (leak)
   */
  private handleEnemyLeak(entityId: EntityId): void {
    store.dispatch(loseLife());
    this.world.entityManager.destroyEntity(entityId);
    
    // Remove from current wave
    const index = this.currentWaveEntities.indexOf(entityId);
    if (index > -1) {
      this.currentWaveEntities.splice(index, 1);
    }
    
    console.log(`💨 Enemy leaked! Remaining in wave: ${this.currentWaveEntities.length}`);
    
    // Check if wave is cleared (all enemies dead or leaked)
    if (this.currentWaveEntities.length === 0) {
      const state = store.getState().game;
      console.log(`✅ Wave ${state.currentWave} cleared (all enemies leaked)! (currentWave: ${state.currentWave}, totalWaves: ${state.totalWaves})`);
      
      if (state.currentWave < state.totalWaves && state.isPlaying) {
        // Start next wave after delay
        console.log(`Scheduling next wave in 3 seconds...`);
        const timer = window.setTimeout(() => {
          const freshState = store.getState().game;
          console.log(`Timer fired: currentWave=${freshState.currentWave}, isPlaying=${freshState.isPlaying}`);
          
          if (freshState.isPlaying && !freshState.isPaused) {
            console.log(`⏭️ Advancing to wave ${freshState.currentWave + 1}`);
            store.dispatch(nextWave());
            this.spawnWave();
          } else {
            console.log(`Not spawning next wave - game state changed`);
          }
        }, 3000);
        this.spawnTimers.push(timer);
      } else if (state.currentWave >= state.totalWaves) {
        console.log('🎉 All waves completed! Victory!');
        // Increment currentWave beyond totalWaves to trigger level complete overlay
        store.dispatch(nextWave());
      }
    }
  }

  /**
   * Handle entity death
   */
  private handleEntityDeath(entityId: EntityId): void {
    const enemy = this.world.entityManager.getComponent<EnemyComponent>(entityId, 'enemy');
    const isEnemy = !!enemy;
    
    if (isEnemy) {
      // Award gold and score for killing enemies
      store.dispatch(addGold(enemy.goldReward));
      store.dispatch(addScore(enemy.goldReward * 10));
      
      // Remove from current wave entities
      const index = this.currentWaveEntities.indexOf(entityId);
      if (index > -1) {
        this.currentWaveEntities.splice(index, 1);
      }
      
      console.log(`Enemy killed! Remaining in wave: ${this.currentWaveEntities.length}`);
    }
    
    // Destroy the entity
    this.world.entityManager.destroyEntity(entityId);

    // Only check wave clearing for enemies
    if (isEnemy && this.currentWaveEntities.length === 0) {
      const state = store.getState().game;
      console.log(`✅ Wave ${state.currentWave} cleared! (currentWave: ${state.currentWave}, totalWaves: ${state.totalWaves}, isPlaying: ${state.isPlaying})`);
      
      if (state.currentWave < state.totalWaves && state.isPlaying) {
        // Increment wave counter and start next wave after delay
        console.log(`Scheduling next wave in 3 seconds...`);
        const timer = window.setTimeout(() => {
          const freshState = store.getState().game;
          console.log(`Timer fired: currentWave=${freshState.currentWave}, isPlaying=${freshState.isPlaying}`);
          
          if (freshState.isPlaying && !freshState.isPaused) {
            console.log(`⏭️ Advancing to wave ${freshState.currentWave + 1}`);
            store.dispatch(nextWave());
            this.spawnWave();
          } else {
            console.log(`Not spawning next wave - game state changed (isPlaying: ${freshState.isPlaying}, isPaused: ${freshState.isPaused})`);
          }
        }, 3000);
        this.spawnTimers.push(timer);
      } else if (state.currentWave >= state.totalWaves) {
        console.log('🎉 All waves completed! Victory!');
        // Increment currentWave beyond totalWaves to trigger level complete overlay
        store.dispatch(nextWave());
      } else {
        console.log(`Not spawning next wave - isPlaying: ${state.isPlaying}`);
      }
    }
  }

  /**
   * Build a tower at a location
   */
  buildTower(
    type: 'archer' | 'mage' | 'artillery' | 'barracks',
    x: number,
    y: number
  ): EntityId | null {
    const costs = { archer: 50, mage: 75, artillery: 100, barracks: 60 };
    const cost = costs[type];
    
    // Check if player has enough gold
    const currentGold = store.getState().game.gold;
    if (currentGold < cost) {
      console.log('Not enough gold!');
      return null;
    }

    // Check if a tower already exists at this location
    const towers = this.world.entityManager.getEntitiesWithComponents('position', 'tower');
    for (const towerId of towers) {
      const towerPos = this.world.entityManager.getComponent<PositionComponent>(towerId, 'position');
      if (towerPos) {
        const distance = Math.sqrt((towerPos.x - x) ** 2 + (towerPos.y - y) ** 2);
        if (distance < 10) { // Tower already exists within 10 pixels
          console.log('Cannot build tower here - spot already occupied!');
          return null;
        }
      }
    }

    // Create tower entity
    const entityId = this.world.entityManager.createEntity();
    
    this.world.entityManager.addComponent(entityId, {
      type: 'position',
      entityId,
      x,
      y,
    });

    this.world.entityManager.addComponent(entityId, {
      type: 'tower',
      entityId,
      towerType: type,
      level: 1,
      cost,
    });

    // Add targeting component
    const ranges = { archer: 150, mage: 120, artillery: 180, barracks: 80 };
    const targetingModes = { archer: 'nearest' as const, mage: 'strongest' as const, artillery: 'nearest' as const, barracks: 'nearest' as const };
    
    if (type !== 'barracks') {
      this.world.entityManager.addComponent<TargetingComponent>(entityId, {
        type: 'targeting',
        entityId,
        range: ranges[type],
        targetId: null,
        targetingMode: targetingModes[type],
      });
    }

    // Add damage component (for attacking towers) with unique characteristics
    if (type !== 'barracks') {
      // TOWER UNIQUE CHARACTERISTICS:
      // Archer: Fast attack, multi-shot (3 arrows), medium damage
      // Mage: Slow attack, chain lightning (3 targets), slows enemies, high damage
      // Artillery: Very slow attack, huge splash damage, longest range
      const damages = { archer: 15, mage: 35, artillery: 60 };
      const attackSpeeds = { archer: 2.0, mage: 0.6, artillery: 0.4 }; // attacks per second
      const armorPiercing = { archer: false, mage: true, artillery: false };
      
      this.world.entityManager.addComponent<DamageComponent>(entityId, {
        type: 'damage',
        entityId,
        damage: damages[type],
        armorPiercing: armorPiercing[type],
        attackSpeed: attackSpeeds[type],
        lastAttackTime: 0,
      });
    } else if (type === 'barracks') {
      // Barracks spawn 3 allied units total
      this.barracksUnitsSpawned.set(entityId, 0);
      
      // Spawn first unit immediately
      this.spawnAlliedUnit(entityId, x, y);
      this.barracksUnitsSpawned.set(entityId, 1);
      
      // Spawn 2 more units with delay (1 unit every 3 seconds)
      let spawnCount = 1;
      const spawnInterval = setInterval(() => {
        if (spawnCount < 3 && this.world.entityManager.hasComponent(entityId, 'tower')) {
          this.spawnAlliedUnit(entityId, x, y);
          spawnCount++;
          this.barracksUnitsSpawned.set(entityId, spawnCount);
          
          if (spawnCount >= 3) {
            clearInterval(spawnInterval);
            console.log(`🏰 Barracks completed: spawned 3 units`);
          }
        } else {
          clearInterval(spawnInterval);
        }
      }, 3000); // Spawn every 3 seconds
    }

    // Deduct gold
    store.dispatch(addGold(-cost));
    
    return entityId;
  }

  /**
   * Find nearest point on the path
   */
  private findNearestPathPoint(x: number, y: number): { x: number; y: number } | null {
    if (this.gamePath.length === 0) return null;
    
    let nearestPoint = this.gamePath[0];
    let nearestDistance = Infinity;
    
    for (const point of this.gamePath) {
      const dx = point.x - x;
      const dy = point.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestPoint = point;
      }
    }
    
    return nearestPoint;
  }

  /**
   * Spawn an allied unit from barracks
   */
  spawnAlliedUnit(barracksId: EntityId, x: number, y: number): EntityId {
    const entityId = this.world.entityManager.createEntity();
    
    // Position units on the path (find nearest path point to barracks)
    const nearestPathPoint = this.findNearestPathPoint(x, y);
    const unitX = nearestPathPoint ? nearestPathPoint.x : x;
    const unitY = nearestPathPoint ? nearestPathPoint.y : y;
    
    // Add small random offset so units don't stack exactly
    const offsetX = (Math.random() - 0.5) * 30;
    const offsetY = (Math.random() - 0.5) * 30;
    
    this.world.entityManager.addComponent(entityId, {
      type: 'position',
      entityId,
      x: unitX + offsetX,
      y: unitY + offsetY,
    });
    
    // Allied unit component
    this.world.entityManager.addComponent<AlliedUnitComponent>(entityId, {
      type: 'allied',
      entityId,
      unitType: 'soldier',
      parentBarracksId: barracksId,
    });
    
    // Health (weak, vulnerable units)
    this.world.entityManager.addComponent(entityId, {
      type: 'health',
      entityId,
      current: 50,    // Lowered from 150
      max: 50,        // Lowered from 150
      armor: 0,       // Lowered from 2
    });
    
    // Targeting enemies (focus on one target at a time)
    this.world.entityManager.addComponent<TargetingComponent>(entityId, {
      type: 'targeting',
      entityId,
      range: 40,
      targetId: null,
      targetingMode: 'nearest',
    });
    
    // Damage (weak melee attack, slow attack speed)
    this.world.entityManager.addComponent<DamageComponent>(entityId, {
      type: 'damage',
      entityId,
      damage: 8,           // Lowered from 15
      armorPiercing: false,
      attackSpeed: 0.5,    // Lowered from 1.0 (attacks every 2 seconds)
      lastAttackTime: 0,
    });
    
    console.log(`Spawned allied soldier (ID: ${entityId}) near barracks`);
    return entityId;
  }

  /**
   * Get build spots
   */
  getBuildSpots(): Array<{ x: number; y: number }> {
    return this.buildSpots;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    console.log('Destroying GameManager - cleaning up');
    
    // Clear all spawn timers
    for (const timer of this.spawnTimers) {
      clearTimeout(timer);
    }
    this.spawnTimers = [];
    
    // Stop gold generation
    this.stopGoldGeneration();
    
    this.world.stop();
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    this.renderer.destroy();
  }
}

