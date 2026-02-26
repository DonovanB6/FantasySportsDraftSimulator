export type NBAPosition = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'GF' | 'FC';
export type NFLPosition = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF';
export type Position = NBAPosition | NFLPosition;

export interface NFLPlayerStats {
  passingYards?: number;
  passingTDs?: number;
  passingInterceptions?: number;
  passingAttempts?: number;
  passingCompletions?: number;
  rushingYards?: number;
  rushingTDs?: number;
  rushingAttempts?: number;
  receptions?: number;
  receivingYards?: number;
  receivingTDs?: number;
  targets?: number;
  fieldGoalsMade?: number;
  fieldGoalsAttempted?: number;
  fieldGoals0_39?: number;
  fieldGoals40_49?: number;
  fieldGoals50plus?: number;
  extraPointsMade?: number;
  extraPointsAttempted?: number;
  sacks?: number;
  defInterceptions?: number;
  defTDs?: number;
  fumbleRecoveries?: number;
  safeties?: number;
  blockedKicks?: number;
  gamesPlayed?: number;
  pointsAllowedPerGame?: number;
  pointsAllowedTotal?: number;
}

export interface Player {
  id: string;
  name: string;
  position: Position;
  teamId: number;
  teamName?: string;
  imageUrl: string;
  height: number;
  weight: number;
  college: string;
  // NBA per-game stats (optional — not present on NFL players)
  ppg?: number;
  apg?: number;
  rpg?: number;
  spg?: number;
  bpg?: number;
  tpg?: number;
  tpm?: number;
  // Universal ranking score: ESPN pts/game for NBA, total PPR pts for NFL
  fantasyScore: number;
  stats2025?: NFLPlayerStats & Record<string, unknown>;
}
