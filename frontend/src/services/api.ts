// API client for Kingdom Clash backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface User {
  id: string;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface SaveFile {
  id: string;
  user_id: string;
  slot_number: number;
  kingdom_name: string;
  current_level: number;
  current_score: number;
  last_played: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  username: string;
  score: number;
  level_reached: number;
  waves_completed: number;
  kingdom_name: string;
  created_at: string;
  rank: number;
}

export interface LeaderboardSubmission {
  score: number;
  level_reached: number;
  waves_completed: number;
  kingdom_name: string;
}

class ApiClient {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  // Auth endpoints
  async register(username: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }

    const data: AuthResponse = await response.json();
    localStorage.setItem('auth_token', data.token);
    return data;
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data: AuthResponse = await response.json();
    localStorage.setItem('auth_token', data.token);
    return data;
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  // Save file endpoints
  async getSaves(): Promise<SaveFile[]> {
    const response = await fetch(`${API_BASE_URL}/saves`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch saves');
    }

    return response.json();
  }

  async createOrUpdateSave(save: {
    slot_number: number;
    kingdom_name: string;
    current_level: number;
    current_score: number;
  }): Promise<SaveFile> {
    const response = await fetch(`${API_BASE_URL}/saves`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(save),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save game');
    }

    return response.json();
  }

  async deleteSave(slotNumber: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/saves/${slotNumber}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete save');
    }
  }

  // Leaderboard endpoints
  async getLeaderboard(limit: number = 50, level?: number): Promise<LeaderboardEntry[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (level) params.append('level', level.toString());
    
    const response = await fetch(`${API_BASE_URL}/leaderboard?${params}`);

    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }

    return response.json();
  }

  async submitScore(submission: LeaderboardSubmission): Promise<{ id: string; rank: number; message: string }> {
    const response = await fetch(`${API_BASE_URL}/leaderboard`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(submission),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit score');
    }

    return response.json();
  }

  async getMyRank(): Promise<{ has_scores: boolean; best_score: number; rank: number; total_entries: number }> {
    const response = await fetch(`${API_BASE_URL}/leaderboard/me`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to get rank');
    }

    return response.json();
  }
}

export const api = new ApiClient();



