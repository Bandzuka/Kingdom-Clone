import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { LeaderboardEntry } from '../services/api';
import './Leaderboard.css';

interface LeaderboardProps {
  onClose: () => void;
}

export function Leaderboard({ onClose }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [myRank, setMyRank] = useState<{ rank: number; score: number } | null>(null);
  const [animateEntries, setAnimateEntries] = useState(false);

  useEffect(() => {
    loadLeaderboard();
    loadMyRank();
  }, [filter]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setAnimateEntries(false); // Reset animation
      const levelFilter = filter === 'all' ? undefined : filter;
      const data = await api.getLeaderboard(50, levelFilter);
      setEntries(data);
      
      // Trigger animation after data loads
      setTimeout(() => setAnimateEntries(true), 100);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyRank = async () => {
    try {
      const data = await api.getMyRank();
      if (data.has_scores) {
        setMyRank({ rank: data.rank, score: data.best_score });
      }
    } catch (error) {
      console.error('Failed to load rank:', error);
    }
  };

  return (
    <div className="leaderboard-overlay">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1>🏆 Leaderboard</h1>
          <button className="close-button" onClick={onClose}>✖️</button>
        </div>

        {myRank && (
          <div className="my-rank-banner">
            <span>Your Best: <strong>#{myRank.rank}</strong></span>
            <span>Score: <strong>{myRank.score.toLocaleString()}</strong></span>
          </div>
        )}

        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Levels
          </button>
          <button 
            className={`filter-tab ${filter === 1 ? 'active' : ''}`}
            onClick={() => setFilter(1)}
          >
            Level 1
          </button>
          <button 
            className={`filter-tab ${filter === 2 ? 'active' : ''}`}
            onClick={() => setFilter(2)}
          >
            Level 2
          </button>
          <button 
            className={`filter-tab ${filter === 3 ? 'active' : ''}`}
            onClick={() => setFilter(3)}
          >
            Level 3
          </button>
        </div>

        <div className="leaderboard-content">
          {loading ? (
            <div className="loading">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <p>No scores yet. Be the first!</p>
            </div>
          ) : (
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player & Kingdom</th>
                  <th>Level</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => (
                  <tr 
                    key={entry.id} 
                    className={`${entry.rank <= 3 ? `top-${entry.rank}` : ''} ${animateEntries ? 'animated' : ''}`}
                    style={{ 
                      animationDelay: `${index * 0.05}s`,
                      opacity: animateEntries ? 1 : 0 
                    }}
                  >
                    <td className="rank-cell">
                      <span className={`rank-badge ${entry.rank <= 3 ? 'medal-bounce' : ''}`}>
                        {entry.rank === 1 && '🥇'}
                        {entry.rank === 2 && '🥈'}
                        {entry.rank === 3 && '🥉'}
                        {entry.rank > 3 && `#${entry.rank}`}
                      </span>
                    </td>
                    <td className="player-cell">
                      <div className="player-info">
                        <span className="username">{entry.username}</span>
                        <span className="kingdom-name">{entry.kingdom_name || 'Unknown Kingdom'}</span>
                      </div>
                    </td>
                    <td className="level-cell">{entry.level_reached}/3</td>
                    <td className="score-cell">{entry.score.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

