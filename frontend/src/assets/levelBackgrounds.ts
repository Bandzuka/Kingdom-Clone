// Tile-based background configuration for each level

export interface LevelBackground {
  baseLayer: string;
  landLayer: string;
  roadTiles: string[];
  decorations: string[];
  stones?: string[];
  trees?: string[];
  other?: string[];
}

export const TILE_SIZE = 64;

export const LEVEL_BACKGROUNDS: Record<number, LevelBackground> = {
  1: {
    baseLayer: '/Level 1 Sprites/game_background_2/layers/main_bg.png',
    landLayer: '/Level 1 Sprites/game_background_2/layers/land.png',
    roadTiles: [
      '/Level 1 Sprites/game_background_2/layers/road_1.png',
      '/Level 1 Sprites/game_background_2/layers/road_2.png',
      '/Level 1 Sprites/game_background_2/layers/road_3.png',
      '/Level 1 Sprites/game_background_2/layers/road_4.png',
      '/Level 1 Sprites/game_background_2/layers/road_5.png',
      '/Level 1 Sprites/game_background_2/layers/road_6.png',
      '/Level 1 Sprites/game_background_2/layers/road_7.png',
      '/Level 1 Sprites/game_background_2/layers/road_8.png',
      '/Level 1 Sprites/game_background_2/layers/road_9.png',
      '/Level 1 Sprites/game_background_2/layers/road_10.png',
    ],
    decorations: [
      '/Level 1 Sprites/game_background_2/layers/decor_1.png',
      '/Level 1 Sprites/game_background_2/layers/decor_2.png',
      '/Level 1 Sprites/game_background_2/layers/decor_3.png',
      '/Level 1 Sprites/game_background_2/layers/decor_4.png',
      '/Level 1 Sprites/game_background_2/layers/decor_5.png',
      '/Level 1 Sprites/game_background_2/layers/decor_6.png',
      '/Level 1 Sprites/game_background_2/layers/decor_7.png',
      '/Level 1 Sprites/game_background_2/layers/decor_8.png',
      '/Level 1 Sprites/game_background_2/layers/decor_9.png',
    ],
    stones: [
      '/Level 1 Sprites/game_background_2/layers/stone_1.png',
      '/Level 1 Sprites/game_background_2/layers/stone_2.png',
      '/Level 1 Sprites/game_background_2/layers/stone_3.png',
      '/Level 1 Sprites/game_background_2/layers/stone_4.png',
      '/Level 1 Sprites/game_background_2/layers/stone_5.png',
      '/Level 1 Sprites/game_background_2/layers/stone_6.png',
      '/Level 1 Sprites/game_background_2/layers/stone_7.png',
      '/Level 1 Sprites/game_background_2/layers/stone_8.png',
      '/Level 1 Sprites/game_background_2/layers/stone_9.png',
    ],
  },
  2: {
    baseLayer: '/Level 2 Sprites/game_background_3/layers/main_bg.png',
    landLayer: '/Level 2 Sprites/game_background_3/layers/land.png',
    roadTiles: [
      '/Level 2 Sprites/game_background_3/layers/road_1.png',
      '/Level 2 Sprites/game_background_3/layers/road_2.png',
      '/Level 2 Sprites/game_background_3/layers/road_3.png',
      '/Level 2 Sprites/game_background_3/layers/road_4.png',
      '/Level 2 Sprites/game_background_3/layers/road_5.png',
      '/Level 2 Sprites/game_background_3/layers/road_6.png',
      '/Level 2 Sprites/game_background_3/layers/road_7.png',
      '/Level 2 Sprites/game_background_3/layers/road_8.png',
      '/Level 2 Sprites/game_background_3/layers/road_9.png',
      '/Level 2 Sprites/game_background_3/layers/road_10.png',
    ],
    decorations: [
      '/Level 2 Sprites/game_background_3/layers/decor_1.png',
      '/Level 2 Sprites/game_background_3/layers/decor_2.png',
      '/Level 2 Sprites/game_background_3/layers/decor_3.png',
      '/Level 2 Sprites/game_background_3/layers/decor_4.png',
      '/Level 2 Sprites/game_background_3/layers/decor_5.png',
      '/Level 2 Sprites/game_background_3/layers/decor_6.png',
    ],
    stones: [
      '/Level 2 Sprites/game_background_3/layers/stone_1.png',
      '/Level 2 Sprites/game_background_3/layers/stone_2.png',
      '/Level 2 Sprites/game_background_3/layers/stone_3.png',
      '/Level 2 Sprites/game_background_3/layers/stone_4.png',
      '/Level 2 Sprites/game_background_3/layers/stone_5.png',
      '/Level 2 Sprites/game_background_3/layers/stone_6.png',
      '/Level 2 Sprites/game_background_3/layers/stone_7.png',
    ],
    trees: [
      '/Level 2 Sprites/game_background_3/layers/tree_1.png',
      '/Level 2 Sprites/game_background_3/layers/tree_2.png',
    ],
    other: [
      '/Level 2 Sprites/game_background_3/layers/lake.png',
    ],
  },
  3: {
    baseLayer: '/Level 3 Sprites/game_background_4/layers/main_bg.png',
    landLayer: '/Level 3 Sprites/game_background_4/layers/land.png',
    roadTiles: [
      '/Level 3 Sprites/game_background_4/layers/road_1.png',
      '/Level 3 Sprites/game_background_4/layers/road_2.png',
      '/Level 3 Sprites/game_background_4/layers/road_3.png',
      '/Level 3 Sprites/game_background_4/layers/road_4.png',
      '/Level 3 Sprites/game_background_4/layers/road_5.png',
      '/Level 3 Sprites/game_background_4/layers/road_6.png',
      '/Level 3 Sprites/game_background_4/layers/road_7.png',
      '/Level 3 Sprites/game_background_4/layers/road_8.png',
      '/Level 3 Sprites/game_background_4/layers/road_9.png',
      '/Level 3 Sprites/game_background_4/layers/road_10.png',
    ],
    decorations: [
      '/Level 3 Sprites/game_background_4/layers/decor_1.png',
      '/Level 3 Sprites/game_background_4/layers/decor_2.png',
      '/Level 3 Sprites/game_background_4/layers/bush_1.png',
      '/Level 3 Sprites/game_background_4/layers/bush_2.png',
      '/Level 3 Sprites/game_background_4/layers/bush_3.png',
      '/Level 3 Sprites/game_background_4/layers/bush_4.png',
      '/Level 3 Sprites/game_background_4/layers/bush_5.png',
    ],
    stones: [
      '/Level 3 Sprites/game_background_4/layers/stone_1.png',
      '/Level 3 Sprites/game_background_4/layers/stone_2.png',
      '/Level 3 Sprites/game_background_4/layers/stone_3.png',
      '/Level 3 Sprites/game_background_4/layers/stone_4.png',
      '/Level 3 Sprites/game_background_4/layers/stone_5.png',
    ],
    trees: [
      '/Level 3 Sprites/game_background_4/layers/tree_1.png',
      '/Level 3 Sprites/game_background_4/layers/tree_2.png',
      '/Level 3 Sprites/game_background_4/layers/tree_3.png',
      '/Level 3 Sprites/game_background_4/layers/tree_4.png',
    ],
    other: [
      '/Level 3 Sprites/game_background_4/layers/river_1.png',
      '/Level 3 Sprites/game_background_4/layers/river_2.png',
      '/Level 3 Sprites/game_background_4/layers/river_3.png',
      '/Level 3 Sprites/game_background_4/layers/river_4.png',
      '/Level 3 Sprites/game_background_4/layers/river_5.png',
      '/Level 3 Sprites/game_background_4/layers/river_6.png',
      '/Level 3 Sprites/game_background_4/layers/bridge.png',
    ],
  },
};




