import * as fs from 'fs';
import * as path from 'path';
import { Player, RawPlayer, PlayersCache, NFLPlayerStats } from '../models/player.model';

const DATA_DIR = path.join(__dirname, '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'players-cache.json');
const NFL_CACHE_FILE = path.join(DATA_DIR, 'nfl-players-cache.json');
const SOURCE_FILE = path.join(__dirname, '..', '..', '..', '2025-26.NBA.Roster.json');

let playersCache: Player[] = [];
let nflPlayersCache: Player[] = [];

export function initializePlayerData(): void {
  // Initialize NBA cache
  if (fs.existsSync(CACHE_FILE)) {
    console.log('Loading NBA players from cache...');
    const cache: PlayersCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
    playersCache = cache.players;
    console.log(`Loaded ${playersCache.length} NBA players from cache`);
  } else {
    console.log('NBA cache not found, processing source data...');
    processAndCachePlayers();
  }

  // Initialize NFL cache if available
  if (fs.existsSync(NFL_CACHE_FILE)) {
    console.log('Loading NFL players from cache...');
    const nflCache: PlayersCache = JSON.parse(fs.readFileSync(NFL_CACHE_FILE, 'utf-8'));
    nflPlayersCache = nflCache.players;
    console.log(`Loaded ${nflPlayersCache.length} NFL players from cache`);
  } else {
    console.log('NFL cache not found. Run scripts/fetch-nfl-data.ts to generate it.');
  }
}

function processAndCachePlayers(): void {
  console.log(`Reading source file: ${SOURCE_FILE}`);
  const rawData = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf-8'));
  const rawPlayers: RawPlayer[] = rawData.players;
  const teams: { tid: number; region: string; name: string }[] = rawData.teams;

  const teamMap = new Map<number, string>();
  teams.forEach(t => teamMap.set(t.tid, `${t.region} ${t.name}`));

  console.log(`Processing ${rawPlayers.length} raw players...`);

  const processedPlayers: Player[] = [];

  for (const raw of rawPlayers) {
    const stats2025 = raw.stats?.find(
      s => s.season === 2025 && s.playoffs === false && s.gp > 0
    );

    if (!stats2025) continue;

    const gp = stats2025.gp;
    const ppg = stats2025.pts / gp;
    const apg = stats2025.ast / gp;
    const rpg = (stats2025.orb + stats2025.drb) / gp;
    const spg = stats2025.stl / gp;
    const bpg = stats2025.blk / gp;
    const tpg = stats2025.tov / gp;
    const tpm = stats2025.tp / gp; // 3-pointers made per game

    // ESPN Standard Points scoring formula (per game)
    const baseScore = (ppg * 1.0) + (rpg * 1.2) + (apg * 1.5) + (spg * 3.0) + (bpg * 3.0) - (tpg * 1.0) + (tpm * 0.5);

    // Estimate double-double and triple-double bonus
    const ddStats = [ppg, rpg, apg].filter(v => v >= 8).sort((a, b) => b - a);
    let ddBonus = 0;
    let tdBonus = 0;
    if (ddStats.length >= 2) {
      const ddRate = Math.min(1, (ddStats[1] - 8) / 8 + 0.15);
      ddBonus = ddRate * 1.5;
      if (ddStats.length >= 3) {
        tdBonus = ddRate * 0.15 * 3;
      }
    }

    const fantasyScore = baseScore + ddBonus + tdBonus;

    const player: Player = {
      id: raw.srID || `player-${raw.name.replace(/\s+/g, '-').toLowerCase()}`,
      name: raw.name,
      position: raw.pos as Player['position'],
      teamId: raw.tid,
      teamName: teamMap.get(raw.tid) || 'Free Agent',
      imageUrl: raw.imgURL || '',
      height: raw.hgt,
      weight: raw.weight,
      college: raw.college || '',
      ppg: Math.round(ppg * 10) / 10,
      apg: Math.round(apg * 10) / 10,
      rpg: Math.round(rpg * 10) / 10,
      spg: Math.round(spg * 10) / 10,
      bpg: Math.round(bpg * 10) / 10,
      tpg: Math.round(tpg * 10) / 10,
      tpm: Math.round(tpm * 10) / 10,
      fantasyScore: Math.round(fantasyScore * 100) / 100,
      stats2025: {
        season: stats2025.season,
        playoffs: stats2025.playoffs,
        gp: stats2025.gp,
        gs: stats2025.gs,
        min: stats2025.min,
        pts: stats2025.pts,
        ast: stats2025.ast,
        orb: stats2025.orb,
        drb: stats2025.drb,
        fg: stats2025.fg,
        fga: stats2025.fga,
        tp: stats2025.tp,
        tpa: stats2025.tpa,
        ft: stats2025.ft,
        fta: stats2025.fta,
        stl: stats2025.stl,
        blk: stats2025.blk,
        tov: stats2025.tov,
        pf: stats2025.pf,
      },
    };

    processedPlayers.push(player);
  }

  processedPlayers.sort((a, b) => b.fantasyScore - a.fantasyScore);

  playersCache = processedPlayers;

  const cache: PlayersCache = {
    generatedAt: new Date().toISOString(),
    sourceFile: '2025-26.NBA.Roster.json',
    players: processedPlayers,
  };

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
  console.log(`Cached ${processedPlayers.length} NBA players to ${CACHE_FILE}`);
}

// NBA player functions
export function getAllPlayers(): Player[] {
  return playersCache;
}

export function getPlayerById(id: string): Player | undefined {
  return playersCache.find(p => p.id === id);
}

export function getPlayersByPosition(position: string): Player[] {
  return playersCache.filter(p => p.position === position);
}

export function getAvailablePlayers(draftedPlayerIds: string[]): Player[] {
  const draftedSet = new Set(draftedPlayerIds);
  return playersCache.filter(p => !draftedSet.has(p.id));
}

export function regenerateCache(): void {
  if (fs.existsSync(CACHE_FILE)) {
    fs.unlinkSync(CACHE_FILE);
  }
  processAndCachePlayers();
}

// NFL player functions
export function getAllNFLPlayers(): Player[] {
  return nflPlayersCache;
}

export function getNFLPlayerById(id: string): Player | undefined {
  return nflPlayersCache.find(p => p.id === id);
}

export function getNFLPlayersByPosition(position: string): Player[] {
  return nflPlayersCache.filter(p => p.position === position);
}

export function getAvailableNFLPlayers(draftedPlayerIds: string[]): Player[] {
  const draftedSet = new Set(draftedPlayerIds);
  return nflPlayersCache.filter(p => !draftedSet.has(p.id));
}
