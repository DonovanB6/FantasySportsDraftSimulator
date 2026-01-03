export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'GF' | 'FC';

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
  ppg: number;
  apg: number;
  rpg: number;
  fantasyScore: number;
}
