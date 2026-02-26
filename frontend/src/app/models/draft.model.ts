import { TeamRoster } from './team.model';

export interface DraftSettings {
  numTeams: number;
  rosterSize: number;
  userTeamIndex: number;
  sport: 'nba' | 'nfl';
}

export interface DraftPick {
  round: number;
  pickInRound: number;
  overallPick: number;
  teamIndex: number;
  playerId: string | null;
  playerName?: string;
  playerPosition?: string;
  fantasyScore?: number;
  timestamp?: string;
}

export type DraftStatus = 'in_progress' | 'completed';

export interface DraftState {
  id: string;
  status: DraftStatus;
  settings: DraftSettings;
  currentPick: number;
  draftOrder: number[];
  picks: DraftPick[];
  teams: TeamRoster[];
  draftedPlayerIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DraftSummary {
  id: string;
  status: string;
  createdAt: string;
  currentPick: number;
  sport: 'nba' | 'nfl';
  totalPicks: number;
}
