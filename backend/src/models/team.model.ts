export type RosterSlot = string;

// NBA-specific constants (kept for backward compatibility)
export const STARTING_SLOTS: RosterSlot[] = ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'UTIL'];
export const BENCH_SLOTS: RosterSlot[] = ['BE1', 'BE2', 'BE3', 'BE4', 'BE5'];
export const ALL_SLOTS: RosterSlot[] = [...STARTING_SLOTS, ...BENCH_SLOTS];

export const SLOT_ELIGIBILITY: Record<string, string[]> = {
  'PG': ['PG', 'G'],
  'SG': ['SG', 'G', 'GF'],
  'SF': ['SF', 'F', 'GF'],
  'PF': ['PF', 'F', 'FC'],
  'C': ['C', 'FC'],
  'G': ['PG', 'SG', 'G', 'GF'],
  'F': ['SF', 'PF', 'F', 'GF', 'FC'],
  'UTIL': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  'BE1': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  'BE2': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  'BE3': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  'BE4': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  'BE5': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
};

export interface RosterSpot {
  slot: RosterSlot;
  playerId: string | null;
  playerName?: string;
  playerPosition?: string;
}

export interface TeamRoster {
  teamIndex: number;
  teamName: string;
  isUser: boolean;
  roster: RosterSpot[];
  totalFantasyScore: number;
}

export function createEmptyRoster(teamIndex: number, isUser: boolean, slots?: string[]): TeamRoster {
  const rosterSlots = slots ?? ALL_SLOTS;
  const roster: RosterSpot[] = rosterSlots.map(slot => ({
    slot,
    playerId: null,
  }));

  return {
    teamIndex,
    teamName: isUser ? 'Your Team' : `Computer ${teamIndex}`,
    isUser,
    roster,
    totalFantasyScore: 0,
  };
}

export function canFillSlot(slot: string, position: string, eligibilityMap?: Record<string, string[]>): boolean {
  const map = eligibilityMap ?? SLOT_ELIGIBILITY;
  return (map[slot] ?? []).includes(position);
}
