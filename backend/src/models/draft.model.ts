import { TeamRoster } from './team.model';
import { Sport } from '../config/sport.config';

export interface DraftSettings {
  numTeams: number;
  rosterSize: number;
  userTeamIndex: number;
  sport: Sport;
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

export function generateSnakeDraftOrder(numTeams: number, numRounds: number): number[] {
  const order: number[] = [];
  for (let round = 0; round < numRounds; round++) {
    const isEvenRound = round % 2 === 0;
    for (let pick = 0; pick < numTeams; pick++) {
      const teamIndex = isEvenRound ? pick : (numTeams - 1 - pick);
      order.push(teamIndex);
    }
  }
  return order;
}

export function initializePicks(numTeams: number, numRounds: number, draftOrder: number[]): DraftPick[] {
  const picks: DraftPick[] = [];
  let overallPick = 1;

  for (let round = 1; round <= numRounds; round++) {
    for (let pickInRound = 1; pickInRound <= numTeams; pickInRound++) {
      const teamIndex = draftOrder[overallPick - 1];
      picks.push({
        round,
        pickInRound,
        overallPick,
        teamIndex,
        playerId: null,
      });
      overallPick++;
    }
  }

  return picks;
}
