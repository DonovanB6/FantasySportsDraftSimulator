"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializePlayerData = initializePlayerData;
exports.getAllPlayers = getAllPlayers;
exports.getPlayerById = getPlayerById;
exports.getPlayersByPosition = getPlayersByPosition;
exports.getAvailablePlayers = getAvailablePlayers;
exports.regenerateCache = regenerateCache;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const DATA_DIR = path.join(__dirname, '..', 'data');
const CACHE_FILE = path.join(DATA_DIR, 'players-cache.json');
const SOURCE_FILE = path.join(__dirname, '..', '..', '..', '2025-26.NBA.Roster.json');
let playersCache = [];
function initializePlayerData() {
    if (fs.existsSync(CACHE_FILE)) {
        console.log('Loading players from cache...');
        const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
        playersCache = cache.players;
        console.log(`Loaded ${playersCache.length} players from cache`);
    }
    else {
        console.log('Cache not found, processing source data...');
        processAndCachePlayers();
    }
}
function processAndCachePlayers() {
    console.log(`Reading source file: ${SOURCE_FILE}`);
    const rawData = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf-8'));
    const rawPlayers = rawData.players;
    const teams = rawData.teams;
    const teamMap = new Map();
    teams.forEach(t => teamMap.set(t.tid, `${t.region} ${t.name}`));
    console.log(`Processing ${rawPlayers.length} raw players...`);
    const processedPlayers = [];
    for (const raw of rawPlayers) {
        const stats2025 = raw.stats?.find(s => s.season === 2025 && s.playoffs === false && s.gp > 0);
        if (!stats2025)
            continue;
        const gp = stats2025.gp;
        const ppg = stats2025.pts / gp;
        const apg = stats2025.ast / gp;
        const rpg = (stats2025.orb + stats2025.drb) / gp;
        const fantasyScore = (ppg + apg + rpg) / 3;
        const player = {
            id: raw.srID || `player-${raw.name.replace(/\s+/g, '-').toLowerCase()}`,
            name: raw.name,
            position: raw.pos,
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
    const cache = {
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
function getAllPlayers() {
    return playersCache;
}
function getPlayerById(id) {
    return playersCache.find(p => p.id === id);
}
function getPlayersByPosition(position) {
    return playersCache.filter(p => p.position === position);
}
function getAvailablePlayers(draftedPlayerIds) {
    const draftedSet = new Set(draftedPlayerIds);
    return playersCache.filter(p => !draftedSet.has(p.id));
}
function regenerateCache() {
    if (fs.existsSync(CACHE_FILE)) {
        fs.unlinkSync(CACHE_FILE);
    }
    processAndCachePlayers();
}
//# sourceMappingURL=player.service.js.map