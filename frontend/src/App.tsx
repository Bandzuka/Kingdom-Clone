// Kingdom Clash Web - Main App Component

import { useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { GameCanvas } from './ui/GameCanvas';
import { HUD } from './ui/HUD';
import { WelcomeScreen } from './ui/WelcomeScreen';
import { AuthScreen } from './ui/AuthScreen';
import { api } from './services/api';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(api.isLoggedIn());
  const [gameStarted, setGameStarted] = useState(false);
  const [activeSaveSlot, setActiveSaveSlot] = useState<number | null>(null);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setGameStarted(false);
    setActiveSaveSlot(null);
  };

  const handleStartGame = (slotNumber: number) => {
    setActiveSaveSlot(slotNumber);
    setGameStarted(true);
  };

  const handleReturnToMenu = async () => {
    // Save current progress to backend using the API
    if (activeSaveSlot) {
      const state = store.getState().game;
      const kingdomName = localStorage.getItem('kingdomName') || 'Unknown Kingdom';
      
      try {
        await api.createOrUpdateSave({
          slot_number: activeSaveSlot,
          kingdom_name: kingdomName,
          current_level: state.currentLevel,
          current_score: state.score,
        });
      } catch (error) {
        console.error('Failed to save game:', error);
      }
    }
    
    // Return to welcome screen
    setGameStarted(false);
    setActiveSaveSlot(null);
  };

  // Expose return to menu and logout functions globally
  (window as any).returnToMenu = handleReturnToMenu;
  (window as any).logout = handleLogout;

  return (
    <Provider store={store}>
      {!isAuthenticated ? (
        <AuthScreen onLoginSuccess={handleLoginSuccess} />
      ) : !gameStarted ? (
        <WelcomeScreen onStartGame={handleStartGame} onLogout={handleLogout} />
      ) : (
        <div className="app">
          <div className="game-container">
            <GameCanvas />
            <HUD />
      </div>
      </div>
      )}
    </Provider>
  );
}

export default App;
