// GameCanvas - React wrapper for PixiJS game

import { useEffect, useRef, useState } from 'react';
import { useAppSelector } from '../store/hooks';
import { GameManager } from '../game/GameManager';
import { TowerMenu } from './TowerMenu';
import './GameCanvas.css';

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameManagerRef = useRef<GameManager | null>(null);
  const initializedRef = useRef(false);
  const { isPlaying, isPaused } = useAppSelector((state) => state.game);
  
  const [towerMenu, setTowerMenu] = useState<{ x: number; y: number } | null>(null);
  const [selectedBuildSpot, setSelectedBuildSpot] = useState<{ x: number; y: number } | null>(null);

  // Initialize game (only once, even in StrictMode)
  useEffect(() => {
    if (!canvasRef.current || initializedRef.current) return;
    
    console.log('Initializing GameManager');
    initializedRef.current = true;

    const gameManager = new GameManager(canvasRef.current);
    gameManagerRef.current = gameManager;

    return () => {
      console.log('Destroying GameManager');
      gameManager.destroy();
      initializedRef.current = false;
    };
  }, []);

  // Handle play/pause
  useEffect(() => {
    if (!gameManagerRef.current || !initializedRef.current) return;

    if (isPlaying && !isPaused) {
      // Start or resume game
      gameManagerRef.current.startGame();
    } else if (isPaused && isPlaying) {
      // Pause game
      gameManagerRef.current.pauseGame();
    }
  }, [isPlaying, isPaused]);

  // Handle canvas clicks
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    console.log('🖱️ Canvas clicked!', event.clientX, event.clientY);
    
    if (!gameManagerRef.current || !canvasRef.current) {
      console.log('⚠️ GameManager or canvas ref not available');
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();
    
    // Account for canvas scaling
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    
    console.log('📍 Canvas rect:', rect.width, 'x', rect.height);
    console.log('📍 Scale factors:', scaleX, scaleY);
    console.log('📍 Canvas coordinates:', x, y);

    // Check if clicked on a build spot
    const buildSpots = gameManagerRef.current.getBuildSpots();
    console.log('🏗️ Build spots:', buildSpots.length);
    
    for (const spot of buildSpots) {
      const distance = Math.sqrt((x - spot.x) ** 2 + (y - spot.y) ** 2);
      console.log(`📏 Distance to spot (${spot.x}, ${spot.y}):`, distance);
      
      if (distance < 40) {
        // Clicked on a build spot
        console.log('✅ Build spot clicked!', spot);
        setSelectedBuildSpot(spot);
        setTowerMenu({ x: event.clientX, y: event.clientY });
        return;
      }
    }
    
    console.log('❌ No build spot found at this location');
  };

  const handleSelectTower = (towerType: 'archer' | 'mage' | 'artillery' | 'barracks') => {
    if (gameManagerRef.current && selectedBuildSpot) {
      gameManagerRef.current.buildTower(towerType, selectedBuildSpot.x, selectedBuildSpot.y);
    }
    setTowerMenu(null);
    setSelectedBuildSpot(null);
  };

  const handleCloseTowerMenu = () => {
    setTowerMenu(null);
    setSelectedBuildSpot(null);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onClick={handleCanvasClick}
      />
      {towerMenu && (
        <TowerMenu
          position={towerMenu}
          onSelectTower={handleSelectTower}
          onClose={handleCloseTowerMenu}
        />
      )}
    </>
  );
}

