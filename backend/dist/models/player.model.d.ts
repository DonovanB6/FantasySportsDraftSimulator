export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F' | 'GF' | 'FC';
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
    stats2025?: PlayerStats;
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
