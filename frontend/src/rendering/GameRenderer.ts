// PixiJS Renderer for Kingdom Clash
// SPRITE SYSTEM: Can be easily reverted by uncommenting the backup backgroundColor below

import * as PIXI from 'pixi.js';
import type { World } from '../ecs/World';
import type { PositionComponent, HealthComponent, TowerComponent, AlliedUnitComponent, EnemyComponent, ProjectileComponent } from '../types';
import { LEVEL_BACKGROUNDS } from '../assets/levelBackgrounds';

export class GameRenderer {
  private app: PIXI.Application;
  private layers: {
    background: PIXI.Container;
    towers: PIXI.Container;
    enemies: PIXI.Container;
    projectiles: PIXI.Container;
    effects: PIXI.Container;
    ui: PIXI.Container;
  };
  private sprites: Map<number, PIXI.Sprite> = new Map();
  private initialized = false;
  private initPromise: Promise<void>;
  
  // Keep references to static graphics
  private pathGraphics: PIXI.Graphics | null = null;
  private buildSpotGraphics: PIXI.Graphics[] = [];
  
  // Tile background sprites
  private backgroundSprites: PIXI.Sprite[] = [];
  private useTiledBackground = true; // Set to false to revert to simple green background
  private useRoadTiles = false; // Set to false to revert to brown procedural path (REVERTED)
  private roadTileSprites: PIXI.Sprite[] = [];

  constructor(canvas: HTMLCanvasElement) {
    // Initialize PixiJS application
    this.app = new PIXI.Application();
    
    // Create layers (will be added to stage after init)
    this.layers = {
      background: new PIXI.Container(),
      towers: new PIXI.Container(),
      enemies: new PIXI.Container(),
      projectiles: new PIXI.Container(),
      effects: new PIXI.Container(),
      ui: new PIXI.Container(),
    };

    // Initialize async and expose the promise
    this.initPromise = this.app.init({
      canvas,
      width: 1280,
      height: 720,
      backgroundColor: 0x87CEEB, // Sky blue (will be covered by land layer)
      // REVERT: Change back to 0x2d5016 (dark green) if tiles don't work
      antialias: true,
    }).then(() => {
      console.log('PixiJS initialized');
      
      // Add layers in order AFTER initialization
      this.app.stage.addChild(this.layers.background);
      this.app.stage.addChild(this.layers.towers);
      this.app.stage.addChild(this.layers.enemies);
      this.app.stage.addChild(this.layers.projectiles);
      this.app.stage.addChild(this.layers.effects);
      this.app.stage.addChild(this.layers.ui);

      // Y-sorting for isometric-style depth
      this.layers.enemies.sortableChildren = true;
      this.layers.towers.sortableChildren = true;
      
      this.initialized = true;
    });
  }

  /**
   * Wait for renderer to be ready
   */
  async waitForInit(): Promise<void> {
    return this.initPromise;
  }

  /**
   * Check if renderer is initialized
   */
  isReady(): boolean {
    return this.initialized;
  }

  /**
   * Render the world state
   */
  render(world: World): void {
    // Don't render until initialized
    if (!this.initialized) return;
    
    // Update sprites for all entities with position
    const entities = world.entityManager.getEntitiesWithComponents('position');

    for (const entityId of entities) {
      const position = world.entityManager.getComponent<PositionComponent>(
        entityId,
        'position'
      );

      if (!position) continue;

      let sprite = this.sprites.get(entityId);

      // Create sprite if it doesn't exist (async for enemies)
      if (!sprite) {
        this.createSpriteForEntity(world, entityId).then(createdSprite => {
          this.sprites.set(entityId, createdSprite);
        });
        continue; // Skip this frame, sprite will appear next frame
      }

      // Update sprite position
      sprite.x = position.x;
      sprite.y = position.y;
      sprite.zIndex = position.y; // Y-sorting for depth
      
      // Apply slow effect visual (blue tint)
      if (world.entityManager.hasComponent(entityId, 'slowEffect')) {
        sprite.tint = 0x6699ff; // Blue tint for slowed enemies
      } else {
        sprite.tint = 0xffffff; // Normal color
      }
      
      // Update HP bar for enemies and allied units
      if (world.entityManager.hasComponent(entityId, 'enemy') || world.entityManager.hasComponent(entityId, 'allied')) {
        this.updateEnemyHealthBar(world, entityId, sprite);
      }
    }

    // Remove sprites for destroyed entities
    const activeEntityIds = new Set(entities);
    for (const [entityId, sprite] of this.sprites) {
      if (!activeEntityIds.has(entityId)) {
        sprite.destroy();
        this.sprites.delete(entityId);
      }
    }
  }

  /**
   * Create a sprite for an entity based on its components
   */
  private async createSpriteForEntity(world: World, entityId: number): Promise<PIXI.Sprite> {
    // Create a temporary invisible sprite if not initialized yet
    if (!this.initialized) {
      const tempSprite = new PIXI.Sprite();
      tempSprite.visible = false;
      return tempSprite;
    }
    
    // Determine entity type and create appropriate sprite
    let sprite: PIXI.Sprite;
    let layer: PIXI.Container;

    if (world.entityManager.hasComponent(entityId, 'tower')) {
      const tower = world.entityManager.getComponent<TowerComponent>(entityId, 'tower');
      sprite = this.createTowerSprite(tower?.towerType || 'archer');
      layer = this.layers.towers;
    } else if (world.entityManager.hasComponent(entityId, 'allied')) {
      const allied = world.entityManager.getComponent<AlliedUnitComponent>(entityId, 'allied');
      sprite = this.createAlliedSprite(allied?.unitType || 'soldier');
      layer = this.layers.towers; // Same layer as towers
    } else if (world.entityManager.hasComponent(entityId, 'enemy')) {
      const enemy = world.entityManager.getComponent<EnemyComponent>(entityId, 'enemy');
      sprite = await this.createEnemySprite(enemy?.enemyType || 'grunt'); // AWAIT async sprite creation
      layer = this.layers.enemies;
    } else if (world.entityManager.hasComponent(entityId, 'projectile')) {
      const projectile = world.entityManager.getComponent<ProjectileComponent>(entityId, 'projectile');
      const projectileType = projectile?.projectileType || 'arrow';
      sprite = this.createProjectileSprite(projectileType);
      layer = this.layers.projectiles;
    } else {
      sprite = this.createPlaceholderSprite(0x888888);
      layer = this.layers.ui;
    }

    layer.addChild(sprite);
    return sprite;
  }

  /**
   * Create tower sprite (placeholder with colored shapes)
   */
  private createTowerSprite(type: string): PIXI.Sprite {
    const graphics = new PIXI.Graphics();
    
    switch (type) {
      case 'archer':
        graphics.circle(0, 0, 20).fill(0x8b4513); // Brown
        graphics.rect(-5, -30, 10, 30).fill(0x654321); // Tower
        graphics.moveTo(-10, -35);
        graphics.lineTo(0, -45);
        graphics.lineTo(10, -35);
        graphics.fill(0x8b4513); // Roof
        break;
      case 'mage':
        graphics.circle(0, 0, 20).fill(0x9370db); // Purple
        graphics.star(0, -25, 5, 15, 10).fill(0xffd700); // Gold star
        graphics.circle(0, -25, 8).fill(0xff00ff, 0.5); // Glowing aura
        break;
      case 'artillery':
        graphics.circle(0, 0, 25).fill(0x696969); // Gray
        graphics.rect(-8, -10, 16, 8).fill(0x2f4f4f); // Cannon
        graphics.circle(-12, -6, 4).fill(0x333333); // Wheel
        graphics.circle(12, -6, 4).fill(0x333333); // Wheel
        break;
      case 'barracks':
        // Military building with flag
        graphics.rect(-18, -25, 36, 25).fill(0x8b7355); // Building
        graphics.rect(-15, -22, 12, 10).fill(0x2f4f4f); // Door
        graphics.rect(3, -22, 8, 6).fill(0x87ceeb); // Window
        graphics.rect(-3, -15, 2, 18).fill(0x654321); // Flagpole
        graphics.moveTo(-3, -15);
        graphics.lineTo(10, -10);
        graphics.lineTo(-3, -5);
        graphics.fill(0xff0000); // Red flag
        break;
      default:
        graphics.circle(0, 0, 20).fill(0x888888);
    }

    const texture = this.app.renderer.generateTexture(graphics);
    const sprite = new PIXI.Sprite(texture);
    
    // Center the sprite on its position
    sprite.anchor.set(0.5, 0.5);
    
    return sprite;
  }

  /**
   * Create enemy sprite with animation
   */
  private async createEnemySprite(type: string): Promise<PIXI.Sprite> {
    const container = new PIXI.Container();
    
    // Map enemy types to sprite folders with correct file prefixes
    const spriteMapping: { [key: string]: { folder: string; prefix: string; scale: number; tint?: number } } = {
      'grunt': { folder: 'grunt', prefix: '7', scale: 0.35 },
      'brute': { folder: 'Brute', prefix: '9', scale: 0.5 },
      'swift': { folder: 'swift', prefix: '4', scale: 0.3 },
      'swifty': { folder: 'swift', prefix: '4', scale: 0.3 },
      'flying': { folder: 'swift', prefix: '4', scale: 0.28, tint: 0x87CEEB }, // Use swift, tint blue
      'caster': { folder: 'grunt', prefix: '7', scale: 0.35, tint: 0x9370DB }, // Use grunt, tint purple
    };
    
    const config = spriteMapping[type] || spriteMapping['grunt'];
    let hpBarY = -40; // HP bar position above sprite
    
    try {
      // Load 3 frames from walk animation for smooth loop (frames 0, 5, 10)
      const walkFrames = [];
      for (const frameNum of [0, 5, 10]) {
        const frameStr = frameNum.toString().padStart(3, '0');
        const framePath = `/Enemies/${config.folder}/${config.prefix}_enemies_1_walk_${frameStr}.png`;
        const texture = await PIXI.Assets.load(framePath);
        walkFrames.push(texture);
      }
      
      // Create animated sprite
      const animatedSprite = new PIXI.AnimatedSprite(walkFrames);
      animatedSprite.anchor.set(0.5, 0.8); // Anchor at bottom-center for better ground placement
      animatedSprite.scale.set(config.scale);
      animatedSprite.animationSpeed = 0.15; // Moderate speed
      animatedSprite.play();
      
      // Apply color tint if specified
      if (config.tint) {
        animatedSprite.tint = config.tint;
      }
      
      // Adjust HP bar position to be just above the sprite's head
      hpBarY = -(animatedSprite.height * 0.7); // Position closer to head area (70% of height)
      
      container.addChild(animatedSprite);
      
    } catch (error) {
      console.warn(`Failed to load animated sprite for ${type}, using fallback`, error);
      
      // Fallback to simple colored circle
      const graphics = new PIXI.Graphics();
      graphics.circle(0, 0, 15).fill(0xff0000);
      const texture = this.app.renderer.generateTexture(graphics);
      const sprite = new PIXI.Sprite(texture);
      sprite.anchor.set(0.5, 0.5);
      container.addChild(sprite);
      hpBarY = -25;
    }
    
    // Create HP bar background
    const hpBarBg = new PIXI.Graphics();
    hpBarBg.rect(-20, hpBarY, 40, 4).fill(0x000000);
    hpBarBg.name = 'hpBarBg';
    
    // Create HP bar foreground (health)
    const hpBarFg = new PIXI.Graphics();
    hpBarFg.rect(-20, hpBarY, 40, 4).fill(0x00ff00);
    hpBarFg.name = 'hpBarFg';
    
    container.addChild(hpBarBg);
    container.addChild(hpBarFg);
    
    // Store HP bar metadata
    (container as any).hpBarY = hpBarY;
    (container as any).hpBarWidth = 40;
    
    // Return container as sprite (PixiJS allows this)
    return container as unknown as PIXI.Sprite;
  }

  /**
   * Create allied unit sprite (friendly soldiers)
   */
  private createAlliedSprite(type: string): PIXI.Sprite {
    const container = new PIXI.Container();
    
    // Create unit body
    const graphics = new PIXI.Graphics();
    let hpBarY = -25;
    
    switch (type) {
      case 'soldier':
        graphics.circle(0, 0, 12).fill(0x4CAF50); // Green
        graphics.rect(-3, -8, 6, 8).fill(0x388E3C); // Shield
        hpBarY = -22;
        break;
      case 'knight':
        graphics.circle(0, 0, 15).fill(0x2196F3); // Blue
        graphics.rect(-4, -10, 8, 10).fill(0x1976D2); // Armor
        hpBarY = -25;
        break;
      default:
        graphics.circle(0, 0, 12).fill(0x4CAF50);
        hpBarY = -22;
    }
    
    // Create HP bar background
    const hpBarBg = new PIXI.Graphics();
    hpBarBg.rect(-15, hpBarY, 30, 3).fill(0x000000);
    hpBarBg.name = 'hpBarBg';
    
    // Create HP bar foreground
    const hpBarFg = new PIXI.Graphics();
    hpBarFg.rect(-15, hpBarY, 30, 3).fill(0x00ff00);
    hpBarFg.name = 'hpBarFg';
    
    const texture = this.app.renderer.generateTexture(graphics);
    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5, 0.5);
    
    container.addChild(sprite);
    container.addChild(hpBarBg);
    container.addChild(hpBarFg);
    
    // Store HP bar Y position
    (container as any).hpBarY = hpBarY;
    (container as any).hpBarWidth = 30; // Allied units have smaller HP bars
    
    return container as unknown as PIXI.Sprite;
  }

  /**
   * Create projectile sprite (NO HP bar - these are just bullets)
   */
  private createProjectileSprite(type: 'arrow' | 'magic' | 'cannonball' | 'lightning' = 'arrow'): PIXI.Sprite {
    const graphics = new PIXI.Graphics();
    
    switch (type) {
      case 'arrow':
        // Brown/gray arrow
        graphics.circle(0, 0, 4).fill(0x8b7355);
        graphics.rect(-2, -8, 4, 8).fill(0x654321);
        break;
      case 'magic':
        // Purple/pink magic orb
        graphics.circle(0, 0, 6).fill(0xff00ff);
        graphics.circle(0, 0, 4).fill(0xffc0ff);
        break;
      case 'cannonball':
        // Large black cannonball with fire trail
        graphics.circle(0, 0, 8).fill(0x2f2f2f);
        graphics.circle(2, 2, 3).fill(0xff4500);
        break;
      case 'lightning':
        // Bright blue-white lightning bolt
        graphics.circle(0, 0, 5).fill(0x00ffff);
        graphics.star(0, 0, 4, 8, 4).fill(0xffffff);
        break;
      default:
        graphics.circle(0, 0, 5).fill(0xffff00);
    }
    
    const texture = this.app.renderer.generateTexture(graphics);
    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5, 0.5);
    return sprite;
  }

  /**
   * Create placeholder sprite
   */
  private createPlaceholderSprite(color: number): PIXI.Sprite {
    const graphics = new PIXI.Graphics();
    graphics.rect(-10, -10, 20, 20).fill(color);
    const texture = this.app.renderer.generateTexture(graphics);
    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5, 0.5);
    return sprite;
  }

  /**
   * Load tiled background for a level
   */
  async loadTiledBackground(level: number): Promise<void> {
    if (!this.initialized || !this.useTiledBackground) return;
    
    console.log(`🎨 Loading tiled background for Level ${level}...`);
    
    // Clear existing background sprites
    for (const sprite of this.backgroundSprites) {
      this.layers.background.removeChild(sprite);
      sprite.destroy();
    }
    this.backgroundSprites = [];
    
    const bgConfig = LEVEL_BACKGROUNDS[level];
    if (!bgConfig) {
      console.warn(`No background config for level ${level}`);
      return;
    }
    
    try {
      // Layer 1: Base background (full screen)
      const baseTexture = await PIXI.Assets.load(bgConfig.baseLayer);
      const baseSprite = new PIXI.Sprite(baseTexture);
      baseSprite.width = 1280;
      baseSprite.height = 720;
      this.layers.background.addChild(baseSprite);
      this.backgroundSprites.push(baseSprite);
      
      // Layer 2: Land layer (full screen)
      const landTexture = await PIXI.Assets.load(bgConfig.landLayer);
      const landSprite = new PIXI.Sprite(landTexture);
      landSprite.width = 1280;
      landSprite.height = 720;
      this.layers.background.addChild(landSprite);
      this.backgroundSprites.push(landSprite);
      
      console.log(`✅ Tiled background loaded for Level ${level}`);
    } catch (error) {
      console.error(`Failed to load background for level ${level}:`, error);
      console.log('⚠️ Falling back to solid color background');
      this.useTiledBackground = false;
    }
  }

  /**
   * Add decorations to the map (trees, stones, bushes)
   * Called after path is drawn so we can avoid placing decorations on the path
   */
  async addDecorations(
    level: number, 
    pathPoints: Array<{ x: number; y: number }> | Array<Array<{ x: number; y: number }>>,
    buildSpots: Array<{ x: number; y: number }>
  ): Promise<void> {
    if (!this.initialized || !this.useTiledBackground) return;
    
    const bgConfig = LEVEL_BACKGROUNDS[level];
    if (!bgConfig) return;
    
    console.log(`🌳 Adding decorations for Level ${level}...`);
    
    // Flatten paths if multiple paths
    const allPathPoints = Array.isArray(pathPoints[0]) && 'x' in pathPoints[0] === false
      ? (pathPoints as Array<Array<{ x: number; y: number }>>).flat()
      : (pathPoints as Array<{ x: number; y: number }>);
    
    // Helper: Check if a position is too close to path or build spots
    const isTooCloseToGameplay = (x: number, y: number, minDistance: number): boolean => {
      // Check path
      for (const point of allPathPoints) {
        const dist = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
        if (dist < minDistance) return true;
      }
      // Check build spots
      for (const spot of buildSpots) {
        const dist = Math.sqrt((x - spot.x) ** 2 + (y - spot.y) ** 2);
        if (dist < minDistance) return true;
      }
      return false;
    };
    
    // Helper: Generate random position within bounds
    const getRandomPosition = (margin: number = 50): { x: number; y: number } => {
      return {
        x: margin + Math.random() * (1280 - margin * 2),
        y: margin + Math.random() * (720 - margin * 2),
      };
    };
    
    try {
      // LEVEL 1: Stones 1-9, Decor 2/3/4
      if (level === 1) {
        // Load and place stones (small, more frequent) - stones 1-9
        if (bgConfig.stones) {
          const stoneCount = 15 + Math.floor(Math.random() * 10); // 15-25 stones
          for (let i = 0; i < stoneCount; i++) {
            let pos = getRandomPosition(30);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 50) && attempts < 20) {
              pos = getRandomPosition(30);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomStone = bgConfig.stones[Math.floor(Math.random() * bgConfig.stones.length)];
            const texture = await PIXI.Assets.load(randomStone);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.2);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place decorations - ONLY decor_2, decor_3, decor_4
        if (bgConfig.decorations) {
          const decorCount = 10 + Math.floor(Math.random() * 8); // 10-18 decorations
          for (let i = 0; i < decorCount; i++) {
            let pos = getRandomPosition(40);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 60) && attempts < 20) {
              pos = getRandomPosition(40);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomDecor = bgConfig.decorations[Math.floor(Math.random() * bgConfig.decorations.length)];
            const decorName = randomDecor.toLowerCase();
            if (!decorName.includes('decor_2') && !decorName.includes('decor_3') && !decorName.includes('decor_4')) {
              continue;
            }
            
            const texture = await PIXI.Assets.load(randomDecor);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.2);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
      }
      
      // LEVEL 2: Forest theme - Trees 1/2, Stones 2-7, Decor 3/4, Lake
      else if (level === 2) {
        // Place lake first (background element) - UPPER RIGHT area
        if (bgConfig.other && bgConfig.other.length > 0) {
          const lakePath = bgConfig.other.find(path => path.toLowerCase().includes('lake'));
          if (lakePath) {
            const texture = await PIXI.Assets.load(lakePath);
            const sprite = new PIXI.Sprite(texture);
            // Position lake in upper-right empty area (red circle location)
            sprite.x = 950; // Upper right
            sprite.y = 160; // Top area
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.7); // Slightly smaller
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place MANY trees (forest theme) - trees 1 and 2 (SMALLER)
        if (bgConfig.trees) {
          const treeCount = 20 + Math.floor(Math.random() * 15); // 20-35 trees (FOREST!)
          const allowedTrees = bgConfig.trees.filter(t => 
            t.toLowerCase().includes('tree_1') || t.toLowerCase().includes('tree_2')
          );
          
          for (let i = 0; i < treeCount; i++) {
            let pos = getRandomPosition(60);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 70) && attempts < 20) {
              pos = getRandomPosition(60);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomTree = allowedTrees[Math.floor(Math.random() * allowedTrees.length)];
            const texture = await PIXI.Assets.load(randomTree);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 1); // Anchor at bottom for trees
            sprite.scale.set(0.3 + Math.random() * 0.2); // 0.3-0.5x (SMALLER)
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
          
          // Add extra trees in the empty corners (strategic placement)
          const cornerPositions = [
            // Upper left corner
            { x: 150, y: 120 }, { x: 200, y: 140 }, { x: 180, y: 180 },
            // Upper right corner
            { x: 1150, y: 100 }, { x: 1200, y: 130 },
            // Lower right corner
            { x: 1100, y: 620 }, { x: 1150, y: 660 }, { x: 1050, y: 650 },
            // Lower left corner (extra)
            { x: 120, y: 620 }, { x: 160, y: 660 },
          ];
          
          for (const pos of cornerPositions) {
            if (isTooCloseToGameplay(pos.x, pos.y, 70)) continue; // Safety check
            
            const randomTree = allowedTrees[Math.floor(Math.random() * allowedTrees.length)];
            const texture = await PIXI.Assets.load(randomTree);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 1);
            sprite.scale.set(0.35 + Math.random() * 0.15); // 0.35-0.5x
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place stones - ONLY stones 2-7
        if (bgConfig.stones) {
          const stoneCount = 12 + Math.floor(Math.random() * 8); // 12-20 stones
          const allowedStones = bgConfig.stones.filter(s => {
            const stoneName = s.toLowerCase();
            return stoneName.includes('stone_2') || stoneName.includes('stone_3') || 
                   stoneName.includes('stone_4') || stoneName.includes('stone_5') ||
                   stoneName.includes('stone_6') || stoneName.includes('stone_7');
          });
          
          for (let i = 0; i < stoneCount; i++) {
            let pos = getRandomPosition(30);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 50) && attempts < 20) {
              pos = getRandomPosition(30);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomStone = allowedStones[Math.floor(Math.random() * allowedStones.length)];
            const texture = await PIXI.Assets.load(randomStone);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.2);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place decorations - ONLY decor_3, decor_4
        if (bgConfig.decorations) {
          const decorCount = 15 + Math.floor(Math.random() * 10); // 15-25 decorations
          for (let i = 0; i < decorCount; i++) {
            let pos = getRandomPosition(40);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 60) && attempts < 20) {
              pos = getRandomPosition(40);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomDecor = bgConfig.decorations[Math.floor(Math.random() * bgConfig.decorations.length)];
            const decorName = randomDecor.toLowerCase();
            if (!decorName.includes('decor_3') && !decorName.includes('decor_4')) {
              continue;
            }
            
            const texture = await PIXI.Assets.load(randomDecor);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.2);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
          
          // Add extra decorations in corners
          const cornerDecorPositions = [
            // Upper left
            { x: 130, y: 150 }, { x: 220, y: 120 },
            // Upper right
            { x: 1180, y: 140 }, { x: 1120, y: 100 },
            // Lower right
            { x: 1080, y: 680 }, { x: 1180, y: 630 },
          ];
          
          const allowedDecors = bgConfig.decorations.filter(d => 
            d.toLowerCase().includes('decor_3') || d.toLowerCase().includes('decor_4')
          );
          
          for (const pos of cornerDecorPositions) {
            if (isTooCloseToGameplay(pos.x, pos.y, 60)) continue;
            
            const randomDecor = allowedDecors[Math.floor(Math.random() * allowedDecors.length)];
            const texture = await PIXI.Assets.load(randomDecor);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.15);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
      }
      
      // LEVEL 3: River/Forest theme - Trees 1/2, Bushes 1-5, Stones 1-5, Decor 1-2 (LIMITED)
      else if (level === 3) {
        // Add grass patches (dot.png) scattered around
        if (bgConfig.other) {
          const dotPath = bgConfig.other.find(path => path.toLowerCase().includes('dot'));
          if (dotPath) {
            const grassPatchCount = 30 + Math.floor(Math.random() * 20); // 30-50 grass patches
            for (let i = 0; i < grassPatchCount; i++) {
              let pos = getRandomPosition(20);
              let attempts = 0;
              while (isTooCloseToGameplay(pos.x, pos.y, 40) && attempts < 10) {
                pos = getRandomPosition(20);
                attempts++;
              }
              if (attempts >= 10) continue;
              
              const texture = await PIXI.Assets.load(dotPath);
              const sprite = new PIXI.Sprite(texture);
              sprite.x = pos.x;
              sprite.y = pos.y;
              sprite.anchor.set(0.5, 0.5);
              sprite.scale.set(0.5 + Math.random() * 0.3); // 0.5-0.8x
              sprite.alpha = 0.7 + Math.random() * 0.3; // Slight transparency variation
              this.layers.background.addChild(sprite);
              this.backgroundSprites.push(sprite);
            }
          }
        }
        
        // Track placed decorations to avoid overlapping
        const placedDecorations: Array<{ x: number; y: number; radius: number }> = [];
        
        // Helper: Check if position overlaps with existing decorations
        const isTooCloseToDecoration = (x: number, y: number, minDistance: number): boolean => {
          for (const decor of placedDecorations) {
            const dist = Math.sqrt((x - decor.x) ** 2 + (y - decor.y) ** 2);
            if (dist < minDistance + decor.radius) return true;
          }
          return false;
        };
        
        // Load and place houses FIRST (so trees avoid them)
        if (bgConfig.decorations) {
          const allowedDecors = bgConfig.decorations.filter(d => {
            const decorName = d.toLowerCase();
            return decorName.includes('decor_1') || decorName.includes('decor_2');
          });
          
          if (allowedDecors.length > 0) {
            // Place 2 houses at the marked locations (force placement)
            const housePositions = [
              { x: 370, y: 310, scale: 0.35 }, // Left middle (green circle) - SMALLER
              { x: 650, y: 630, scale: 0.5 },  // Bottom center
            ];
            
            for (const housePosition of housePositions) {
              // Add house to placed decorations list with larger radius
              placedDecorations.push({ 
                x: housePosition.x, 
                y: housePosition.y, 
                radius: 80 // Large radius to keep trees away
              });
              
              const randomDecor = allowedDecors[Math.floor(Math.random() * allowedDecors.length)];
              const texture = await PIXI.Assets.load(randomDecor);
              const sprite = new PIXI.Sprite(texture);
              sprite.x = housePosition.x;
              sprite.y = housePosition.y;
              sprite.anchor.set(0.5, 0.5);
              sprite.scale.set(housePosition.scale);
              this.layers.background.addChild(sprite);
              this.backgroundSprites.push(sprite);
            }
          }
        }
        
        // Load and place trees - REDUCED count and better distribution
        if (bgConfig.trees) {
          const treeCount = 25 + Math.floor(Math.random() * 10); // 25-35 trees (REDUCED from 35-55)
          const allowedTrees = bgConfig.trees.filter(t => 
            t.toLowerCase().includes('tree_1') || t.toLowerCase().includes('tree_2')
          );
          
          for (let i = 0; i < treeCount; i++) {
            let pos = getRandomPosition(60);
            let attempts = 0;
            // Check both gameplay areas AND existing decorations
            while ((isTooCloseToGameplay(pos.x, pos.y, 70) || isTooCloseToDecoration(pos.x, pos.y, 60)) && attempts < 30) {
              pos = getRandomPosition(60);
              attempts++;
            }
            if (attempts >= 30) continue;
            
            // Add tree to placed decorations
            placedDecorations.push({ x: pos.x, y: pos.y, radius: 40 });
            
            const randomTree = allowedTrees[Math.floor(Math.random() * allowedTrees.length)];
            const texture = await PIXI.Assets.load(randomTree);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 1); // Anchor at bottom for trees
            sprite.scale.set(0.3 + Math.random() * 0.2); // 0.3-0.5x
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
          
          // Add strategic trees in specific areas (avoiding houses)
          const strategicPositions = [
            // Upper left corner cluster (fill red circle area)
            { x: 120, y: 140 }, { x: 160, y: 120 }, { x: 200, y: 160 },
            // Upper right corner
            { x: 1150, y: 100 }, { x: 1200, y: 130 },
            // Lower right corner  
            { x: 1100, y: 620 }, { x: 1150, y: 660 },
            // Lower left corner
            { x: 120, y: 640 }, { x: 160, y: 680 },
            // Top edge (spread out)
            { x: 500, y: 100 }, { x: 800, y: 90 },
            // Bottom edge (spread out)
            { x: 280, y: 680 }, { x: 900, y: 670 },
          ];
          
          for (const pos of strategicPositions) {
            if (isTooCloseToGameplay(pos.x, pos.y, 70)) continue;
            if (isTooCloseToDecoration(pos.x, pos.y, 60)) continue; // Check existing decorations
            
            placedDecorations.push({ x: pos.x, y: pos.y, radius: 40 });
            
            const randomTree = allowedTrees[Math.floor(Math.random() * allowedTrees.length)];
            const texture = await PIXI.Assets.load(randomTree);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 1);
            sprite.scale.set(0.35 + Math.random() * 0.15);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place stones - ONLY stones 1-5
        if (bgConfig.stones) {
          const stoneCount = 12 + Math.floor(Math.random() * 8); // 12-20 stones
          const allowedStones = bgConfig.stones.filter(s => {
            const stoneName = s.toLowerCase();
            return stoneName.includes('stone_1') || stoneName.includes('stone_2') || 
                   stoneName.includes('stone_3') || stoneName.includes('stone_4') ||
                   stoneName.includes('stone_5');
          });
          
          for (let i = 0; i < stoneCount; i++) {
            let pos = getRandomPosition(30);
            let attempts = 0;
            while (isTooCloseToGameplay(pos.x, pos.y, 50) && attempts < 20) {
              pos = getRandomPosition(30);
              attempts++;
            }
            if (attempts >= 20) continue;
            
            const randomStone = allowedStones[Math.floor(Math.random() * allowedStones.length)];
            const texture = await PIXI.Assets.load(randomStone);
            const sprite = new PIXI.Sprite(texture);
            sprite.x = pos.x;
            sprite.y = pos.y;
            sprite.anchor.set(0.5, 0.5);
            sprite.scale.set(0.4 + Math.random() * 0.2);
            this.layers.background.addChild(sprite);
            this.backgroundSprites.push(sprite);
          }
        }
        
        // Load and place bushes - bushes 1-5 (with collision detection)
        if (bgConfig.decorations) {
          const bushCount = 12 + Math.floor(Math.random() * 8); // 12-20 bushes (slightly reduced)
          const allowedBushes = bgConfig.decorations.filter(d => {
            const decorName = d.toLowerCase();
            return decorName.includes('bush_1') || decorName.includes('bush_2') || 
                   decorName.includes('bush_3') || decorName.includes('bush_4') ||
                   decorName.includes('bush_5');
          });
          
          if (allowedBushes.length > 0) {
            for (let i = 0; i < bushCount; i++) {
              let pos = getRandomPosition(40);
              let attempts = 0;
              // Check both gameplay and existing decorations
              while ((isTooCloseToGameplay(pos.x, pos.y, 60) || isTooCloseToDecoration(pos.x, pos.y, 50)) && attempts < 25) {
                pos = getRandomPosition(40);
                attempts++;
              }
              if (attempts >= 25) continue;
              
              placedDecorations.push({ x: pos.x, y: pos.y, radius: 30 });
              
              const randomBush = allowedBushes[Math.floor(Math.random() * allowedBushes.length)];
              const texture = await PIXI.Assets.load(randomBush);
              const sprite = new PIXI.Sprite(texture);
              sprite.x = pos.x;
              sprite.y = pos.y;
              sprite.anchor.set(0.5, 0.5);
              sprite.scale.set(0.4 + Math.random() * 0.2);
              this.layers.background.addChild(sprite);
              this.backgroundSprites.push(sprite);
            }
          }
        }
      }
      
      console.log(`✅ Decorations added for Level ${level}`);
    } catch (error) {
      console.warn(`Failed to load some decorations for level ${level}:`, error);
    }
  }

  /**
   * Draw road tiles along the path
   */
  async drawRoadTiles(
    level: number,
    paths: Array<{ x: number; y: number }> | Array<Array<{ x: number; y: number }>>
  ): Promise<void> {
    if (!this.initialized || !this.useRoadTiles) return;
    
    console.log(`🛣️ Drawing road tiles for Level ${level}...`);
    
    // Clear old road tiles
    for (const sprite of this.roadTileSprites) {
      this.layers.background.removeChild(sprite);
      sprite.destroy();
    }
    this.roadTileSprites = [];
    
    const bgConfig = LEVEL_BACKGROUNDS[level];
    if (!bgConfig || !bgConfig.roadTiles || bgConfig.roadTiles.length === 0) {
      console.warn(`No road tiles for level ${level}`);
      return;
    }
    
    // Ensure paths is an array of paths
    const pathsToDraw = Array.isArray(paths[0]) && 'x' in paths[0] === false 
      ? paths as Array<Array<{ x: number; y: number }>>
      : [paths as Array<{ x: number; y: number }>];
    
    try {
      // Pre-load all road tile textures
      const roadTextures = await Promise.all(
        bgConfig.roadTiles.map(path => PIXI.Assets.load(path))
      );
      
      // Draw each path
      for (const path of pathsToDraw) {
        if (path.length < 2) continue;
        
        // Place road tiles along the path
        for (let i = 0; i < path.length - 1; i++) {
          const start = path[i];
          const end = path[i + 1];
          
          // Calculate distance and angle between points
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          
          // Place tiles along this segment
          const tileSize = 64; // Assuming 64x64 tiles
          const numTiles = Math.ceil(distance / tileSize);
          
          for (let j = 0; j < numTiles; j++) {
            const t = j / numTiles;
            const x = start.x + dx * t;
            const y = start.y + dy * t;
            
            // Choose road tile based on angle (cycle through available tiles for variety)
            const tileIndex = j % roadTextures.length;
            const texture = roadTextures[tileIndex];
            
            const sprite = new PIXI.Sprite(texture);
            sprite.x = x;
            sprite.y = y;
            sprite.anchor.set(0.5, 0.5);
            sprite.rotation = angle; // Rotate to match path direction
            sprite.scale.set(1.2); // Slightly larger to ensure coverage
            
            this.layers.background.addChild(sprite);
            this.roadTileSprites.push(sprite);
          }
        }
        
        // Place extra tile at the very end
        const lastPoint = path[path.length - 1];
        const secondLastPoint = path[path.length - 2];
        const dx = lastPoint.x - secondLastPoint.x;
        const dy = lastPoint.y - secondLastPoint.y;
        const angle = Math.atan2(dy, dx);
        
        const sprite = new PIXI.Sprite(roadTextures[0]);
        sprite.x = lastPoint.x;
        sprite.y = lastPoint.y;
        sprite.anchor.set(0.5, 0.5);
        sprite.rotation = angle;
        sprite.scale.set(1.2);
        
        this.layers.background.addChild(sprite);
        this.roadTileSprites.push(sprite);
      }
      
      console.log(`✅ Road tiles drawn: ${this.roadTileSprites.length} tiles`);
    } catch (error) {
      console.error(`Failed to draw road tiles:`, error);
      console.log('⚠️ Falling back to procedural path');
      this.useRoadTiles = false;
    }
  }

  /**
   * Draw the game path for enemies to follow
   */
  drawPath(paths: Array<{ x: number; y: number }> | Array<Array<{ x: number; y: number }>>): void {
    if (!this.initialized) return;
    
    // Skip if using road tiles instead
    if (this.useRoadTiles) {
      console.log('Using road tiles instead of procedural path');
      return;
    }
    
    // Remove old path if it exists
    if (this.pathGraphics) {
      this.layers.background.removeChild(this.pathGraphics);
      this.pathGraphics.destroy();
    }
    
    // Create new persistent graphics
    this.pathGraphics = new PIXI.Graphics();
    
    // Convert single path to array of paths (unused but kept for potential future use)
    // @ts-expect-error - Unused variable kept for potential future use
    const _pathArray = Array.isArray(paths[0]) && 'x' in paths[0] === false 
      ? [paths as Array<{ x: number; y: number }>]
      : paths as Array<Array<{ x: number; y: number }>>;
    
    // Check if paths is a single path or multiple paths
    const isMultiplePaths = Array.isArray(paths[0]) && 'x' in paths[0] === false;
    const pathsToDraw = isMultiplePaths 
      ? paths as Array<Array<{ x: number; y: number }>>
      : [paths as Array<{ x: number; y: number }>];
    
    let totalWaypoints = 0;
    
    // Draw each path
    for (const path of pathsToDraw) {
      if (path.length < 2) continue;
      totalWaypoints += path.length;

      // Draw shadow/outline (darkest, widest)
      this.pathGraphics.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        this.pathGraphics.lineTo(path[i].x, path[i].y);
      }
      this.pathGraphics.stroke({ width: 52, color: 0x2a1f15 });

      // Draw path border (dark brown)
      this.pathGraphics.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        this.pathGraphics.lineTo(path[i].x, path[i].y);
      }
      this.pathGraphics.stroke({ width: 46, color: 0x4a3520 });

      // Draw main path (lighter brown)
      this.pathGraphics.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        this.pathGraphics.lineTo(path[i].x, path[i].y);
      }
      this.pathGraphics.stroke({ width: 40, color: 0x8b7355 });

      // Draw center line (dirt path detail)
      this.pathGraphics.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        this.pathGraphics.lineTo(path[i].x, path[i].y);
      }
      this.pathGraphics.stroke({ width: 2, color: 0x6b5545, alpha: 0.5 });

      // Draw START marker (green) for each path
      this.pathGraphics.circle(path[0].x, path[0].y, 20).fill(0x00aa00);
      this.pathGraphics.circle(path[0].x, path[0].y, 12).fill(0x00ff00);
    }
    
    // Draw END marker (red) only on the FIRST path's endpoint (main path always comes first)
    const firstPath = pathsToDraw[0];
    if (firstPath && firstPath.length > 0) {
      const end = firstPath[firstPath.length - 1];
      this.pathGraphics.circle(end.x, end.y, 20).fill(0xaa0000);
      this.pathGraphics.circle(end.x, end.y, 12).fill(0xff0000);
    }

    this.layers.background.addChild(this.pathGraphics);
    
    console.log(`Path(s) drawn with ${totalWaypoints} total waypoints (${pathsToDraw.length} path(s))`);
  }

  /**
   * Draw build spots where towers can be placed
   */
  drawBuildSpots(spots: Array<{ x: number; y: number }>): void {
    if (!this.initialized) return;
    
    // Remove old build spots if they exist
    for (const graphics of this.buildSpotGraphics) {
      this.layers.background.removeChild(graphics);
      graphics.destroy();
    }
    this.buildSpotGraphics = [];
    
    // Create new persistent graphics for each spot
    for (const spot of spots) {
      const graphics = new PIXI.Graphics();
      
      // Draw shadow
      graphics.circle(spot.x + 2, spot.y + 2, 32).fill({ color: 0x000000, alpha: 0.3 });
      
      // Draw stone platform base (outer)
      graphics.circle(spot.x, spot.y, 32).fill(0x3a3a3a);
      
      // Draw platform surface
      graphics.circle(spot.x, spot.y, 28).fill(0x555555);
      
      // Draw inner highlight
      graphics.circle(spot.x, spot.y, 24).fill(0x666666);
      
      // Draw center circle
      graphics.circle(spot.x, spot.y, 18).fill(0x777777);
      
      // Draw decorative cross
      graphics.rect(spot.x - 10, spot.y - 1, 20, 2).fill(0x888888);
      graphics.rect(spot.x - 1, spot.y - 10, 2, 20).fill(0x888888);
      
      // Draw center dot
      graphics.circle(spot.x, spot.y, 4).fill(0xaaaaaa);
      
      this.layers.background.addChild(graphics);
      this.buildSpotGraphics.push(graphics);
    }
    
    console.log('Enhanced build spots drawn:', spots.length);
  }

  /**
   * Draw decorative trees
   */
  private drawTree(x: number, y: number, size: number = 1): PIXI.Graphics {
    const graphics = new PIXI.Graphics();
    
    const trunkWidth = 8 * size;
    const trunkHeight = 20 * size;
    const foliageRadius = 18 * size;
    
    // Tree shadow
    graphics.ellipse(x, y + 5, foliageRadius * 1.2, foliageRadius * 0.6)
      .fill({ color: 0x000000, alpha: 0.2 });
    
    // Trunk
    graphics.rect(x - trunkWidth / 2, y - trunkHeight, trunkWidth, trunkHeight)
      .fill(0x6b4423);
    
    // Trunk highlight
    graphics.rect(x - trunkWidth / 2 + 2, y - trunkHeight, 2, trunkHeight)
      .fill({ color: 0x8b5a3c, alpha: 0.6 });
    
    // Foliage layers (3 circles for depth)
    graphics.circle(x, y - trunkHeight - 5, foliageRadius * 1.1)
      .fill(0x2d5016); // Dark green base
    graphics.circle(x - 5, y - trunkHeight - 8, foliageRadius)
      .fill(0x3d7020); // Medium green
    graphics.circle(x + 5, y - trunkHeight - 12, foliageRadius * 0.9)
      .fill(0x4d9030); // Light green top
    
    return graphics;
  }

  /**
   * Draw decorative house
   */
  private drawHouse(x: number, y: number, size: number = 1): PIXI.Graphics {
    const graphics = new PIXI.Graphics();
    
    const width = 40 * size;
    const height = 35 * size;
    const roofHeight = 25 * size;
    
    // House shadow
    graphics.rect(x + 3, y + 3, width, height)
      .fill({ color: 0x000000, alpha: 0.3 });
    
    // House walls
    graphics.rect(x, y, width, height)
      .fill(0x8b7355); // Brown walls
    
    // Roof
    graphics.moveTo(x - 5, y);
    graphics.lineTo(x + width / 2, y - roofHeight);
    graphics.lineTo(x + width + 5, y);
    graphics.lineTo(x - 5, y);
    graphics.fill(0x8b4513); // Darker brown roof
    
    // Roof highlight
    graphics.moveTo(x - 5, y);
    graphics.lineTo(x + width / 2, y - roofHeight);
    graphics.lineTo(x + width / 2 + 3, y - roofHeight + 3);
    graphics.lineTo(x - 2, y);
    graphics.fill({ color: 0xa0522d, alpha: 0.6 });
    
    // Door
    graphics.rect(x + width / 2 - 6, y + height - 18, 12, 18)
      .fill(0x4a3520);
    
    // Window
    graphics.rect(x + 8, y + 10, 10, 10)
      .fill(0x87ceeb); // Sky blue window
    graphics.rect(x + width - 18, y + 10, 10, 10)
      .fill(0x87ceeb);
    
    // Window frames
    graphics.rect(x + 12.5, y + 10, 1, 10).fill(0x4a3520);
    graphics.rect(x + 8, y + 14.5, 10, 1).fill(0x4a3520);
    graphics.rect(x + width - 13.5, y + 10, 1, 10).fill(0x4a3520);
    graphics.rect(x + width - 18, y + 14.5, 10, 1).fill(0x4a3520);
    
    return graphics;
  }

  /**
   * Draw castle walls at finish line
   */
  private drawCastleWalls(x: number, y: number): PIXI.Graphics {
    const graphics = new PIXI.Graphics();
    
    const wallWidth = 100;
    const wallHeight = 80;
    const towerWidth = 35;
    const towerHeight = 100;
    
    // Left tower shadow
    graphics.rect(x - wallWidth / 2 - towerWidth + 3, y - towerHeight + 3, towerWidth, towerHeight)
      .fill({ color: 0x000000, alpha: 0.3 });
    
    // Left tower
    graphics.rect(x - wallWidth / 2 - towerWidth, y - towerHeight, towerWidth, towerHeight)
      .fill(0x696969); // Gray stone
    
    // Left tower battlements
    for (let i = 0; i < 4; i++) {
      graphics.rect(x - wallWidth / 2 - towerWidth + i * 10, y - towerHeight - 8, 8, 8)
        .fill(0x808080);
    }
    
    // Right tower shadow
    graphics.rect(x + wallWidth / 2 + 3, y - towerHeight + 3, towerWidth, towerHeight)
      .fill({ color: 0x000000, alpha: 0.3 });
    
    // Right tower
    graphics.rect(x + wallWidth / 2, y - towerHeight, towerWidth, towerHeight)
      .fill(0x696969);
    
    // Right tower battlements
    for (let i = 0; i < 4; i++) {
      graphics.rect(x + wallWidth / 2 + i * 10, y - towerHeight - 8, 8, 8)
        .fill(0x808080);
    }
    
    // Center wall shadow
    graphics.rect(x - wallWidth / 2 + 3, y - wallHeight + 3, wallWidth, wallHeight)
      .fill({ color: 0x000000, alpha: 0.3 });
    
    // Center wall
    graphics.rect(x - wallWidth / 2, y - wallHeight, wallWidth, wallHeight)
      .fill(0x808080);
    
    // Wall battlements
    for (let i = 0; i < 8; i++) {
      graphics.rect(x - wallWidth / 2 + i * 14, y - wallHeight - 6, 10, 6)
        .fill(0x909090);
    }
    
    // Gate (arched)
    graphics.moveTo(x - 20, y);
    graphics.lineTo(x - 20, y - 40);
    graphics.arcTo(x - 20, y - 50, x, y - 55, 10);
    graphics.arcTo(x + 20, y - 50, x + 20, y - 40, 10);
    graphics.lineTo(x + 20, y);
    graphics.lineTo(x - 20, y);
    graphics.fill(0x2a1810); // Dark brown gate
    
    // Gate details
    graphics.rect(x - 1, y - 45, 2, 45).fill(0x3a2820);
    graphics.rect(x - 18, y - 30, 36, 2).fill(0x3a2820);
    graphics.rect(x - 18, y - 15, 36, 2).fill(0x3a2820);
    
    // Flag on left tower
    graphics.moveTo(x - wallWidth / 2 - towerWidth / 2, y - towerHeight - 8);
    graphics.lineTo(x - wallWidth / 2 - towerWidth / 2, y - towerHeight - 35);
    graphics.stroke({ width: 2, color: 0x4a3520 });
    
    graphics.moveTo(x - wallWidth / 2 - towerWidth / 2, y - towerHeight - 35);
    graphics.lineTo(x - wallWidth / 2 - towerWidth / 2 + 20, y - towerHeight - 30);
    graphics.lineTo(x - wallWidth / 2 - towerWidth / 2, y - towerHeight - 25);
    graphics.fill(0xdc143c); // Crimson flag
    
    return graphics;
  }

  /**
   * Draw all decorations for a level
   */
  drawDecorations(decorations: Array<{ type: 'tree' | 'house' | 'castle'; x: number; y: number; size?: number }>): void {
    if (!this.initialized) return;
    
    for (const deco of decorations) {
      let graphics: PIXI.Graphics;
      
      switch (deco.type) {
        case 'tree':
          graphics = this.drawTree(deco.x, deco.y, deco.size || 1);
          break;
        case 'house':
          graphics = this.drawHouse(deco.x, deco.y, deco.size || 1);
          break;
        case 'castle':
          graphics = this.drawCastleWalls(deco.x, deco.y);
          break;
        default:
          continue;
      }
      
      this.layers.background.addChild(graphics);
    }
    
    console.log('Decorations drawn:', decorations.length);
  }

  /**
   * Clean up renderer
   */
  destroy(): void {
    for (const sprite of this.sprites.values()) {
      sprite.destroy();
    }
    this.sprites.clear();
    
    // Clean up static graphics
    if (this.pathGraphics) {
      this.pathGraphics.destroy();
      this.pathGraphics = null;
    }
    
    for (const graphics of this.buildSpotGraphics) {
      graphics.destroy();
    }
    this.buildSpotGraphics = [];
    
    // Only destroy if initialized
    if (this.initialized && this.app) {
      this.app.destroy(true);
    }
  }

  /**
   * Update enemy/allied health bar
   */
  private updateEnemyHealthBar(world: World, entityId: number, sprite: PIXI.Sprite): void {
    const health = world.entityManager.getComponent<HealthComponent>(entityId, 'health');
    if (!health) return;
    
    // Sprite is actually a container for enemies and allied units
    const container = sprite as unknown as PIXI.Container;
    const hpBarFg = container.getChildByName('hpBarFg') as PIXI.Graphics;
    const hpBarBg = container.getChildByName('hpBarBg') as PIXI.Graphics;
    
    if (hpBarFg && hpBarBg) {
      // Get HP bar position and size from container metadata
      const hpBarY = (container as any).hpBarY || -30;
      const maxBarWidth = (container as any).hpBarWidth || 40;
      const halfWidth = maxBarWidth / 2;
      
      // Calculate health percentage
      const healthPercent = health.current / health.max;
      
      // Update HP bar width
      hpBarFg.clear();
      const barWidth = maxBarWidth * healthPercent;
      
      // Color based on health
      let color = 0x00ff00; // Green
      if (healthPercent < 0.3) {
        color = 0xff0000; // Red
      } else if (healthPercent < 0.6) {
        color = 0xffff00; // Yellow
      }
      
      hpBarFg.rect(-halfWidth, hpBarY, barWidth, 4).fill(color);
      
      // Make sure background is visible too
      hpBarBg.clear();
      hpBarBg.rect(-halfWidth, hpBarY, maxBarWidth, 4).fill(0x000000);
    }
  }

  /**
   * Get the PixiJS app instance
   */
  getApp(): PIXI.Application {
    return this.app;
  }
}

