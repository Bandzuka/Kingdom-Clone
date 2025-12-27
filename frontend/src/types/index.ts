// Core Types for Kingdom Clash

export type EntityId = number;

export interface Vector2 {
  x: number;
  y: number;
}

export interface Component {
  entityId: EntityId;
}

// Component Types
export interface PositionComponent extends Component {
  type: 'position';
  x: number;
  y: number;
}

export interface VelocityComponent extends Component {
  type: 'velocity';
  vx: number;
  vy: number;
}

export interface HealthComponent extends Component {
  type: 'health';
  current: number;
  max: number;
  armor: number;
}

export interface TargetingComponent extends Component {
  type: 'targeting';
  range: number;
  targetId: EntityId | null;
  targetingMode: 'nearest' | 'strongest' | 'weakest' | 'first';
}

export interface DamageComponent extends Component {
  type: 'damage';
  damage: number;
  armorPiercing: boolean;
  attackSpeed: number;
  lastAttackTime: number;
}

export interface PathFollowingComponent extends Component {
  type: 'pathFollowing';
  pathIndex: number;
  speed: number;
}

export interface TowerComponent extends Component {
  type: 'tower';
  towerType: 'archer' | 'mage' | 'artillery' | 'barracks';
  level: number;
  cost: number;
}

export interface EnemyComponent extends Component {
  type: 'enemy';
  enemyType: 'grunt' | 'brute' | 'swift' | 'flying' | 'caster' | 'boss';
  goldReward: number;
}

export interface AlliedUnitComponent extends Component {
  type: 'allied';
  unitType: 'soldier' | 'knight';
  parentBarracksId: EntityId;
}

export interface ProjectileComponent extends Component {
  type: 'projectile';
  targetId: EntityId;
  speed: number;
  damage: number;
  armorPiercing: boolean;
  // Special effects
  splashRadius?: number;      // Artillery: damage in radius
  slowEffect?: number;         // Mage: slow enemies (0-1, e.g., 0.5 = 50% slow)
  slowDuration?: number;       // Duration of slow in ticks
  chainTargets?: number;       // Mage: chain to N additional targets
  projectileType?: 'arrow' | 'magic' | 'cannonball' | 'lightning';
}

export interface SlowEffectComponent extends Component {
  type: 'slowEffect';
  entityId: EntityId;
  slowAmount: number;        // 0-1, e.g., 0.5 = 50% slow
  remainingTicks: number;    // How long the slow lasts
}

export type GameComponent =
  | PositionComponent
  | VelocityComponent
  | HealthComponent
  | TargetingComponent
  | DamageComponent
  | PathFollowingComponent
  | TowerComponent
  | EnemyComponent
  | ProjectileComponent
  | AlliedUnitComponent
  | SlowEffectComponent;

// Game State
export interface GameState {
  gold: number;
  lives: number;
  currentWave: number;
  totalWaves: number;
  isPlaying: boolean;
  isPaused: boolean;
  score: number;
  gameSpeed: number; // 1 = normal, 2 = 2x speed
  currentLevel: number;
  totalLevels: number;
}

export interface WaveDefinition {
  waveNumber: number;
  enemies: Array<{
    type: 'grunt' | 'brute' | 'flying' | 'caster' | 'boss';
    count: number;
    spawnDelay: number;
  }>;
}

