export type NBAPosition = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'GF' | 'FC';
export type NFLPosition = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DEF';
export type Position = NBAPosition | NFLPosition;

export interface PlayerStats {
  season: number;
  playoffs: boolean;
  gp: number;
  gs: number;
  min: number;
  pts: number;
  ast: number;
  orb: number;
  drb: number;
  fg: number;
  fga: number;
  tp: number;
  tpa: number;
  ft: number;
  fta: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
}

export interface NFLPlayerStats {
  // Passing
  passingYards?: number;
  passingTDs?: number;
  passingInterceptions?: number;
  passingAttempts?: number;
  passingCompletions?: number;
  // Rushing
  rushingYards?: number;
  rushingTDs?: number;
  rushingAttempts?: number;
  // Receiving
  receptions?: number;
  receivingYards?: number;
  receivingTDs?: number;
  targets?: number;
  // Kicker
  fieldGoalsMade?: number;
  fieldGoalsAttempted?: number;
  fieldGoals0_39?: number;
  fieldGoals40_49?: number;
  fieldGoals50plus?: number;
  extraPointsMade?: number;
  extraPointsAttempted?: number;
  // DEF/ST
  sacks?: number;
  defInterceptions?: number;
  defTDs?: number;
  fumbleRecoveries?: number;
  safeties?: number;
  blockedKicks?: number;
  gamesPlayed?: number;
  pointsAllowedPerGame?: number;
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
  // NBA per-game stats (optional for NFL players)
  ppg?: number;
  apg?: number;
  rpg?: number;
  spg?: number;
  bpg?: number;
  tpg?: number;
  tpm?: number; // 3-pointers made per game
  // Universal ranking score (ESPN pts/game for NBA, total PPR pts for NFL)
  fantasyScore: number;
  stats2025?: PlayerStats | NFLPlayerStats;
}

export interface RawPlayer {
  srID: string;
  name: string;
  pos: string;
  tid: number;
  imgURL?: string;
  hgt: number;
  weight: number;
  college?: string;
  stats: RawPlayerStats[];
}

export interface RawPlayerStats {
  season: number;
  playoffs: boolean;
  gp: number;
  gs: number;
  min: number;
  pts: number;
  ast: number;
  orb: number;
  drb: number;
  fg: number;
  fga: number;
  tp: number;
  tpa: number;
  ft: number;
  fta: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
}

export interface PlayersCache {
  generatedAt: string;
  sourceFile: string;
  players: Player[];
}
