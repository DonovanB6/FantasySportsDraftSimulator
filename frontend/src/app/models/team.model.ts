import { Position } from './player.model';

export type RosterSlot =
  | 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'UTIL'
  | 'BE1' | 'BE2' | 'BE3' | 'BE4' | 'BE5';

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
