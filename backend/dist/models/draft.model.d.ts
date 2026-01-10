import { TeamRoster } from './team.model';
export interface DraftSettings {
    numTeams: number;
    rosterSize: number;
    userTeamIndex: number;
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
export declare function generateSnakeDraftOrder(numTeams: number, numRounds: number): number[];
export declare function initializePicks(numTeams: number, numRounds: number, draftOrder: number[]): DraftPick[];
