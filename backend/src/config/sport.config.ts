export type Sport = 'nba' | 'nfl';

export interface SportConfig {
  rounds: number;
  startingSlots: string[];
  benchSlots: string[];
  allSlots: string[];
  slotEligibility: Record<string, string[]>;
  positions: string[];
}

export const SPORT_CONFIGS: Record<Sport, SportConfig> = {
  nba: {
    rounds: 13,
    startingSlots: ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'UTIL'],
    benchSlots: ['BE1', 'BE2', 'BE3', 'BE4', 'BE5'],
    allSlots: ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'UTIL', 'BE1', 'BE2', 'BE3', 'BE4', 'BE5'],
    slotEligibility: {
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
    },
    positions: ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
  },
  nfl: {
    rounds: 15,
    startingSlots: ['QB', 'RB1', 'RB2', 'WR1', 'WR2', 'TE', 'FLX', 'K', 'DEF'],
    benchSlots: ['BE1', 'BE2', 'BE3', 'BE4', 'BE5', 'BE6'],
    allSlots: ['QB', 'RB1', 'RB2', 'WR1', 'WR2', 'TE', 'FLX', 'K', 'DEF', 'BE1', 'BE2', 'BE3', 'BE4', 'BE5', 'BE6'],
    slotEligibility: {
      'QB': ['QB'],
      'RB1': ['RB'],
      'RB2': ['RB'],
      'WR1': ['WR'],
      'WR2': ['WR'],
      'TE': ['TE'],
      'FLX': ['RB', 'WR', 'TE'],
      'K': ['K'],
      'DEF': ['DEF'],
      'BE1': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
      'BE2': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
      'BE3': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
      'BE4': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
      'BE5': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
      'BE6': ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
    },
    positions: ['QB', 'RB', 'WR', 'TE', 'K', 'DEF'],
  },
};
