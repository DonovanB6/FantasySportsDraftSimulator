import * as fs from 'fs';
import * as path from 'path';
import { Player, RawPlayer, PlayersCache, Position } from '../models/player.model';

const DATA_DIR = path.join(__dirname, '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'players-cache.json');
const SOURCE_FILE = path.join(__dirname, '..', '..', '..', '2025-26.NBA.Roster.json');

let playersCache: Player[] = [];

export function initializePlayerData(): void {
  if (fs.existsSync(CACHE_FILE)) {
    console.log('Loading players from cache...');
    const cache: PlayersCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
    playersCache = cache.players;
    console.log(`Loaded ${playersCache.length} players from cache`);
  } else {
    console.log('Cache not found, processing source data...');
    processAndCachePlayers();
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
    const fantasyScore = (ppg + apg + rpg) / 3;

    const player: Player = {
      id: raw.srID || `player-${raw.name.replace(/\s+/g, '-').toLowerCase()}`,
      name: raw.name,
      position: raw.pos as Position,
      teamId: raw.tid,
      teamName: teamMap.get(raw.tid) || 'Free Agent',
      imageUrl: raw.imgURL || '',
      height: raw.hgt,
      weight: raw.weight,
      college: raw.college || '',
      ppg: Math.round(ppg * 10) / 10,
      apg: Math.round(apg * 10) / 10,
      rpg: Math.round(rpg * 10) / 10,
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
  console.log(`Cached ${processedPlayers.length} players to ${CACHE_FILE}`);
}

export function getAllPlayers(): Player[] {
  return playersCache;
}

export function getPlayerById(id: string): Player | undefined {
  return playersCache.find(p => p.id === id);
}

export function getPlayersByPosition(position: Position): Player[] {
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
