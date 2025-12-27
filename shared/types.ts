// Shared types between frontend and backend

export interface User {
  id: string;
  email: string;
  handle: string;
  created_at: string;
}

export interface Profile {
  user_id: string;
  mmr: number;
  cosmetics: Record<string, unknown>;
  meta_upgrades: Record<string, unknown>;
}

export interface Run {
  id: string;
  user_id: string;
  mode: 'campaign' | 'endless' | 'challenge';
  seed: number;
  score: number;
  duration: number;
  finished_at: string | null;
  verified: boolean;
  created_at: string;
}

export interface RunInput {
  seq: number;
  action: string;
  data: Record<string, unknown>;
  ts: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  handle: string;
  score: number;
  updated_at: string;
}

// API Request/Response DTOs

export interface RegisterRequest {
  email: string;
  handle: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface StartRunRequest {
  mode: 'campaign' | 'endless' | 'challenge';
  seed?: number;
}

export interface StartRunResponse {
  run_id: string;
  seed: number;
}

export interface FinishRunRequest {
  run_id: string;
  score: number;
  duration: number;
  inputs: RunInput[];
}

export interface FinishRunResponse {
  verified: boolean;
  final_score: number;
  rank?: number;
}







