// HUD (Heads-Up Display) Component

import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { startGame, pauseGame, resumeGame, resetGame, nextLevel } from '../store/gameSlice';
import { api } from '../services/api';
import './HUD.css';

export function HUD() {
  const { gold, lives, currentWave, totalWaves, isPlaying, isPaused, score, currentLevel, totalLevels } =
    useAppSelector((state) => state.game);
  const dispatch = useAppDispatch();
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ rank: number; message: string } | null>(null);

  // Auto-submit score when game ends (victory or defeat)
  useEffect(() => {
    const isGameOver = lives === 0;
    const isVictory = currentWave > totalWaves && lives > 0 && isPlaying && currentLevel >= totalLevels;
    
    if ((isGameOver || isVictory) && !scoreSubmitted && score > 0) {
      submitScoreToLeaderboard();
    }
  }, [lives, currentWave, totalWaves, isPlaying, currentLevel, totalLevels, scoreSubmitted, score]);

  const submitScoreToLeaderboard = async () => {
    try {
      setScoreSubmitted(true);
      const kingdomName = localStorage.getItem('kingdomName') || 'Unknown Kingdom';
      
      const result = await api.submitScore({
        score,
        level_reached: currentLevel,
        waves_completed: currentWave - 1,
        kingdom_name: kingdomName,
      });
      
      setSubmitResult({ rank: result.rank, message: result.message });
      console.log(`🏆 Score submitted! Rank: #${result.rank}`);
    } catch (error) {
      console.error('Failed to submit score:', error);
    }
  };

  const handleStartGame = () => {
    dispatch(startGame());
  };

  const handlePauseToggle = () => {
    if (isPaused) {
      dispatch(resumeGame());
    } else {
      dispatch(pauseGame());
    }
  };

  const handleRestart = () => {
    dispatch(resetGame());
    window.location.reload(); // Reload page to reset game
  };

  const handleMainMenu = () => {
    // Save current progress before returning to menu
    const activeSaveSlot = localStorage.getItem('activeSaveSlot');
    if (activeSaveSlot) {
      const kingdomName = localStorage.getItem('kingdomName') || 'Unknown Kingdom';
      const saveData = {
        kingdomName,
        currentLevel,
        currentScore: score,
        lastPlayed: new Date().toLocaleDateString(),
      };
      localStorage.setItem(`saveSlot${activeSaveSlot}`, JSON.stringify(saveData));
    }
    
    // Call global return to menu function
    if ((window as any).returnToMenu) {
      (window as any).returnToMenu();
    }
  };

  const handleNextLevel = async () => {
    console.log(`⏭️ Advancing to next level from level ${currentLevel}...`);
    
    // Submit score to leaderboard when completing a level
    if (!scoreSubmitted && score > 0) {
      await submitScoreToLeaderboard();
    }
    
    // Save current progress to backend before advancing
    const activeSaveSlot = localStorage.getItem('activeSaveSlot');
    if (activeSaveSlot) {
      const kingdomName = localStorage.getItem('kingdomName') || 'Unknown Kingdom';
      
      try {
        // Save with next level (before dispatch to ensure backend is updated)
        await api.createOrUpdateSave({
          slot_number: parseInt(activeSaveSlot),
          kingdom_name: kingdomName,
          current_level: currentLevel + 1, // Save the NEXT level
          current_score: score,
        });
        console.log(`✅ Saved progress to backend: Level ${currentLevel + 1}`);
      } catch (error) {
        console.error('Failed to save progress to backend:', error);
      }
    }
    
    // Dispatch nextLevel to update Redux state
    dispatch(nextLevel());
    
    // Small delay to ensure Redux state is updated
    setTimeout(() => {
      console.log('🔄 Reloading page to load next level...');
      window.location.reload();
    }, 100);
  };

  // Check if level is complete (all waves cleared and still alive)
  // currentWave > totalWaves means wave 5 finished and tried to advance to wave 6
  const isLevelComplete = currentWave > totalWaves && lives > 0 && isPlaying;
  const isGameComplete = isLevelComplete && currentLevel >= totalLevels;

  return (
    <div className="hud">
      <div className="hud-top">
        <div className="hud-stat">
          <span className="hud-label">🗺️ Level:</span>
          <span className="hud-value">
            {currentLevel} / {totalLevels}
          </span>
        </div>
        <div className="hud-stat">
          <span className="hud-label">🌊 Wave:</span>
          <span className="hud-value">
            {Math.min(currentWave, totalWaves)} / {totalWaves}
          </span>
        </div>
        <div className="hud-stat">
          <span className="hud-label">💰 Gold:</span>
          <span className="hud-value">{gold}</span>
          {isPlaying && !isPaused && (
            <span className="hud-income" title="Passive income">+5/5s</span>
          )}
        </div>
        <div className="hud-stat">
          <span className="hud-label">❤️ Lives:</span>
          <span className="hud-value">{lives}</span>
        </div>
        <div className="hud-stat">
          <span className="hud-label">⭐ Score:</span>
          <span className="hud-value">{score}</span>
        </div>
      </div>

      <div className="hud-controls">
        {!isPlaying && (
          <button className="hud-button hud-button-start" onClick={handleStartGame}>
            🚀 Start Game
          </button>
        )}
        {isPlaying && (
          <>
            <button className="hud-button hud-button-pause" onClick={handlePauseToggle}>
              {isPaused ? '▶️ Resume' : '⏸️ Pause'}
            </button>
            <button className="hud-button hud-button-restart" onClick={handleRestart}>
              🔄 Restart
            </button>
            <button className="hud-button hud-button-menu" onClick={handleMainMenu}>
              🏠 Menu
            </button>
          </>
        )}
      </div>

      {lives === 0 && (
        <div className="game-over-overlay">
          <div className="game-over-content">
            <h1>Game Over</h1>
            <p>Final Score: {score}</p>
            <p>Waves Survived: {currentWave - 1}</p>
            {submitResult && (
              <p style={{ color: '#ffd700', fontSize: '20px', marginTop: '15px' }}>
                🏆 Rank: #{submitResult.rank} on Leaderboard!
              </p>
            )}
            <div className="overlay-buttons">
              <button className="hud-button hud-button-restart" onClick={handleRestart}>
                🔄 Try Again
              </button>
              <button className="hud-button hud-button-menu" onClick={handleMainMenu}>
                🏠 Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {isGameComplete && (
        <div className="game-over-overlay">
          <div className="game-over-content victory">
            <h1>🎉 Victory!</h1>
            <p>You conquered all {totalLevels} levels!</p>
            <p>Final Score: {score}</p>
            {submitResult && (
              <p style={{ color: '#ffd700', fontSize: '22px', marginTop: '15px', fontWeight: 'bold' }}>
                🏆 Rank: #{submitResult.rank} on Leaderboard!
              </p>
            )}
            <div className="overlay-buttons">
              <button className="hud-button hud-button-start" onClick={handleRestart}>
                🔄 Play Again
              </button>
              <button className="hud-button hud-button-menu" onClick={handleMainMenu}>
                🏠 Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {isLevelComplete && !isGameComplete && (
        <div className="game-over-overlay">
          <div className="game-over-content level-complete">
            <h1>✅ Level {currentLevel} Complete!</h1>
            <p>Score: {score}</p>
            <p>Lives Remaining: {lives}</p>
            {submitResult && (
              <p style={{ color: '#ffd700', fontSize: '20px', marginTop: '15px' }}>
                🏆 Rank: #{submitResult.rank} on Leaderboard!
              </p>
            )}
            <div className="overlay-buttons">
              <button className="hud-button hud-button-start" onClick={handleNextLevel}>
                ➡️ Next Level
              </button>
              <button className="hud-button hud-button-menu" onClick={handleMainMenu}>
                🏠 Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

