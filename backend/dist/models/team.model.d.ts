import { Position } from './player.model';
export type RosterSlot = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'UTIL' | 'BE1' | 'BE2' | 'BE3' | 'BE4' | 'BE5';
export declare const STARTING_SLOTS: RosterSlot[];
export declare const BENCH_SLOTS: RosterSlot[];
export declare const ALL_SLOTS: RosterSlot[];
export declare const SLOT_ELIGIBILITY: Record<RosterSlot, Position[]>;
export interface RosterSpot {
    slot: RosterSlot;
    playerId: string | null;
    playerName?: string;
    playerPosition?: Position;
}
export interface TeamRoster {
    teamIndex: number;
    teamName: string;
    isUser: boolean;
    roster: RosterSpot[];
    totalFantasyScore: number;
}
export declare function createEmptyRoster(teamIndex: number, isUser: boolean): TeamRoster;
export declare function canFillSlot(slot: RosterSlot, position: Position): boolean;
