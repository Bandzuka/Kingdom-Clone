// Redux slice for game state

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { GameState } from '../types';

// Load saved level from localStorage
const savedLevel = localStorage.getItem('currentLevel');
const savedScore = localStorage.getItem('currentScore');

const initialState: GameState = {
  gold: 100,
  lives: 20,
  currentWave: 0,
  totalWaves: 5, // 5 waves per level
  isPlaying: false,
  isPaused: false,
  score: savedScore ? parseInt(savedScore, 10) : 0,
  gameSpeed: 1,
  currentLevel: savedLevel ? parseInt(savedLevel, 10) : 1,
  totalLevels: 3,
};

export const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startGame: (state) => {
      state.isPlaying = true;
      state.isPaused = false;
      state.currentWave = 1;
    },
    pauseGame: (state) => {
      state.isPaused = true;
    },
    resumeGame: (state) => {
      state.isPaused = false;
    },
    addGold: (state, action: PayloadAction<number>) => {
      state.gold += action.payload;
    },
    spendGold: (state, action: PayloadAction<number>) => {
      state.gold = Math.max(0, state.gold - action.payload);
    },
    loseLife: (state) => {
      state.lives = Math.max(0, state.lives - 1);
      if (state.lives === 0) {
        state.isPlaying = false;
      }
    },
    nextWave: (state) => {
      state.currentWave = state.currentWave + 1;
      // Allow currentWave to exceed totalWaves to detect level completion
    },
    nextLevel: (state) => {
      state.currentLevel = Math.min(state.totalLevels, state.currentLevel + 1);
      state.currentWave = 0; // Reset waves for new level
      state.lives = 20; // Restore lives for new level
      
      // Note: Actual backend save is handled in HUD component's handleNextLevel
      // This just updates the Redux state
      localStorage.setItem('currentLevel', state.currentLevel.toString());
      localStorage.setItem('currentScore', state.score.toString());
    },
    addScore: (state, action: PayloadAction<number>) => {
      state.score += action.payload;
      
      // Note: Backend save is handled periodically in App.tsx returnToMenu
      // Just update localStorage for quick access
      localStorage.setItem('currentScore', state.score.toString());
    },
    setGameSpeed: (state, action: PayloadAction<number>) => {
      state.gameSpeed = action.payload;
    },
    resetGame: () => {
      // Clear localStorage
      localStorage.removeItem('currentLevel');
      localStorage.removeItem('currentScore');
      return initialState;
    },
    loadSave: (state, action: PayloadAction<{ level: number; score: number }>) => {
      // Load save data into Redux state
      state.currentLevel = action.payload.level;
      state.score = action.payload.score;
      state.currentWave = 0;
      state.gold = 100;
      state.lives = 20;
      state.isPlaying = false;
      state.isPaused = false;
    },
  },
});

export const {
  startGame,
  pauseGame,
  resumeGame,
  addGold,
  spendGold,
  loseLife,
  nextWave,
  nextLevel,
  addScore,
  setGameSpeed,
  resetGame,
  loadSave,
} = gameSlice.actions;

export default gameSlice.reducer;

