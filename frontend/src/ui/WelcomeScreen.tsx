import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loadSave } from '../store/gameSlice';
import { api } from '../services/api';
import type { SaveFile } from '../services/api';
import { Leaderboard } from './Leaderboard';
import './WelcomeScreen.css';

interface SaveSlot {
  slotNumber: number;
  exists: boolean;
  kingdomName?: string;
  level?: number;
  score?: number;
  lastPlayed?: string;
}

interface WelcomeScreenProps {
  onStartGame: (slotNumber: number) => void;
  onLogout: () => void;
}

export function WelcomeScreen({ onStartGame, onLogout }: WelcomeScreenProps) {
  const dispatch = useDispatch();
  const [saveSlots, setSaveSlots] = useState<SaveSlot[]>([]);
  const [showNameInput, setShowNameInput] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [kingdomName, setKingdomName] = useState('');
  const [loading, setLoading] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    loadSavesFromBackend();
  }, []);

  const loadSavesFromBackend = async () => {
    try {
      setLoading(true);
      const saves = await api.getSaves();
      
      // Create slots array with backend data
      const slots: SaveSlot[] = [];
      for (let i = 1; i <= 3; i++) {
        const save = saves.find((s: SaveFile) => s.slot_number === i);
        if (save) {
          slots.push({
            slotNumber: i,
            exists: true,
            kingdomName: save.kingdom_name,
            level: save.current_level,
            score: save.current_score,
            lastPlayed: new Date(save.last_played).toLocaleDateString(),
          });
        } else {
          slots.push({ slotNumber: i, exists: false });
        }
      }
      setSaveSlots(slots);
    } catch (error) {
      console.error('Failed to load saves:', error);
      // Initialize empty slots on error
      setSaveSlots([
        { slotNumber: 1, exists: false },
        { slotNumber: 2, exists: false },
        { slotNumber: 3, exists: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = (slot: SaveSlot) => {
    if (slot.exists) {
      // Load existing save from backend
      localStorage.setItem('activeSaveSlot', slot.slotNumber.toString());
      localStorage.setItem('kingdomName', slot.kingdomName || 'Unknown Kingdom');
      
      // Load save data into Redux
      dispatch(loadSave({
        level: slot.level || 1,
        score: slot.score || 0,
      }));
      
      // Start the game
      onStartGame(slot.slotNumber);
    } else {
      // New game - show kingdom name input
      setSelectedSlot(slot.slotNumber);
      setShowNameInput(true);
      setKingdomName('');
    }
  };

  const handleStartNewGame = async () => {
    if (!kingdomName.trim()) {
      alert('Please enter a kingdom name!');
      return;
    }

    if (selectedSlot === null) return;

    try {
      // Create new save in backend
      await api.createOrUpdateSave({
        slot_number: selectedSlot,
        kingdom_name: kingdomName.trim(),
        current_level: 1,
        current_score: 0,
      });

      // Set active save slot
      localStorage.setItem('activeSaveSlot', selectedSlot.toString());
      localStorage.setItem('kingdomName', kingdomName.trim());
      
      // Load fresh game state into Redux (Level 1, Score 0)
      dispatch(loadSave({
        level: 1,
        score: 0,
      }));
      
      // Start the game
      onStartGame(selectedSlot);
    } catch (error) {
      alert(`Failed to create save: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleCancelNameInput = () => {
    setShowNameInput(false);
    setSelectedSlot(null);
    setKingdomName('');
  };

  const handleDeleteSlot = async (slotNumber: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (confirm(`Delete save slot ${slotNumber}?`)) {
      try {
        await api.deleteSave(slotNumber);
        
        // Refresh slots from backend
        await loadSavesFromBackend();
      } catch (error) {
        alert(`Failed to delete save: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="welcome-screen">
        <div className="welcome-container">
          <div className="welcome-header">
            <h1 className="game-title">⚔️ Kingdom Clash</h1>
            <p className="game-subtitle">Loading saves...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="welcome-screen">
      <div className="welcome-container">
        <div className="welcome-header">
          <h1 className="game-title">⚔️ Kingdom Clash</h1>
          <p className="game-subtitle">Tower Defense Adventure</p>
          <button 
            className="logout-button" 
            onClick={onLogout}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              padding: '8px 16px',
              background: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🚪 Logout
          </button>
        </div>

        <div className="save-slots">
          <h2 className="slots-title">Select Save Slot</h2>
          
          {saveSlots.map((slot) => (
            <div
              key={slot.slotNumber}
              className={`save-slot ${slot.exists ? 'has-save' : 'empty-slot'}`}
              onClick={() => handleSlotClick(slot)}
            >
              <div className="slot-header">
                <span className="slot-number">Slot {slot.slotNumber}</span>
                {slot.exists && (
                  <button
                    className="delete-button"
                    onClick={(e) => handleDeleteSlot(slot.slotNumber, e)}
                    title="Delete save"
                  >
                    🗑️
                  </button>
                )}
              </div>

              {slot.exists ? (
                <div className="slot-info">
                  <div className="kingdom-name">
                    👑 {slot.kingdomName}
                  </div>
                  <div className="slot-stats">
                    <div className="slot-stat">
                      <span className="stat-label">🗺️</span>
                      <span className="stat-value">{slot.level}/3</span>
                    </div>
                    <div className="slot-stat">
                      <span className="stat-label">⭐</span>
                      <span className="stat-value">{slot.score}</span>
                    </div>
                  </div>
                  <div className="slot-date">
                    {slot.lastPlayed}
                  </div>
                </div>
              ) : (
                <div className="slot-empty">
                  <span className="empty-icon">➕</span>
                  <span className="empty-text">New Game</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="welcome-footer">
          <button 
            className="leaderboard-button"
            onClick={() => setShowLeaderboard(true)}
          >
            🏆 Leaderboard
          </button>
          <p className="version">v1.0.0</p>
        </div>
      </div>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <Leaderboard onClose={() => setShowLeaderboard(false)} />
      )}

      {/* Kingdom Name Input Modal */}
      {showNameInput && (
        <div className="name-input-overlay">
          <div className="name-input-modal">
            <h2 className="modal-title">👑 Name Your Kingdom</h2>
            <p className="modal-subtitle">Choose a name for your realm</p>
            
            <input
              type="text"
              className="kingdom-input"
              placeholder="Enter kingdom name..."
              value={kingdomName}
              onChange={(e) => setKingdomName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleStartNewGame();
                }
              }}
              maxLength={20}
              autoFocus
            />
            
            <div className="modal-buttons">
              <button className="modal-button modal-button-start" onClick={handleStartNewGame}>
                ⚔️ Start Adventure
              </button>
              <button className="modal-button modal-button-cancel" onClick={handleCancelNameInput}>
                ✖️ Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

