/**
 * Fetches 2025 NFL season stats from ESPN's unofficial API and builds
 * the nfl-players-cache.json used by the NFL draft mode.
 *
 * Run from the /backend directory:
 *   npx ts-node src/scripts/fetch-nfl-data.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';

const DATA_DIR = path.join(__dirname, '..', 'data');
const NFL_CACHE_FILE = path.join(DATA_DIR, 'nfl-players-cache.json');

// ─── Helpers ────────────────────────────────────────────────────────────────

function fetchJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          reject(new Error(`Failed to parse JSON from ${url}: ${data.slice(0, 200)}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error(`Timeout: ${url}`)); });
  });
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── PPR Scoring ─────────────────────────────────────────────────────────────

interface NFLStats {
  passingYards: number;
  passingTDs: number;
  passingInterceptions: number;
  passingAttempts: number;
  passingCompletions: number;
  rushingYards: number;
  rushingTDs: number;
  rushingAttempts: number;
  receptions: number;
  receivingYards: number;
  receivingTDs: number;
  targets: number;
  fieldGoalsMade: number;
  fieldGoalsAttempted: number;
  fieldGoals0_39: number;
  fieldGoals40_49: number;
  fieldGoals50plus: number;
  extraPointsMade: number;
  extraPointsAttempted: number;
  sacks: number;
  defInterceptions: number;
  defTDs: number;
  fumbleRecoveries: number;
  safeties: number;
  blockedKicks: number;
  gamesPlayed: number;
  pointsAllowedTotal: number;
  pointsAllowedPerGame: number;
}

function calcPPRScore(pos: string, stats: NFLStats): number {
  let score = 0;

  if (pos === 'QB') {
    score += (stats.passingYards / 25);
    score += stats.passingTDs * 4;
    score += stats.passingInterceptions * -2;
    score += (stats.rushingYards / 10);
    score += stats.rushingTDs * 6;
    score += stats.receptions * 1; // QBs rarely catch but include for completeness
    score += (stats.receivingYards / 10);
  } else if (pos === 'RB' || pos === 'WR' || pos === 'TE') {
    score += stats.receptions * 1;
    score += (stats.receivingYards / 10);
    score += stats.receivingTDs * 6;
    score += (stats.rushingYards / 10);
    score += stats.rushingTDs * 6;
  } else if (pos === 'K') {
    score += stats.fieldGoals0_39 * 3;
    score += stats.fieldGoals40_49 * 4;
    score += stats.fieldGoals50plus * 5;
    score += stats.extraPointsMade * 1;
    const missedFGs = stats.fieldGoalsAttempted - stats.fieldGoalsMade;
    score += missedFGs * -1;
  } else if (pos === 'DEF') {
    score += stats.sacks * 1;
    score += stats.defInterceptions * 2;
    score += stats.fumbleRecoveries * 2;
    score += stats.defTDs * 6;
    score += stats.safeties * 2;
    score += stats.blockedKicks * 2;
    // Points allowed bonus: calculated per game then multiplied by games played
    // Applied across the season
    const gp = stats.gamesPlayed || 17;
    const ppg = stats.pointsAllowedPerGame;
    let bonusPerGame = 0;
    if (ppg === 0) bonusPerGame = 10;
    else if (ppg <= 6) bonusPerGame = 7;
    else if (ppg <= 13) bonusPerGame = 4;
    else if (ppg <= 20) bonusPerGame = 1;
    else if (ppg <= 27) bonusPerGame = 0;
    else if (ppg <= 34) bonusPerGame = -1;
    else bonusPerGame = -4;
    score += bonusPerGame * gp;
  }

  return Math.round(score * 100) / 100;
}

// ─── ESPN API Fetching ────────────────────────────────────────────────────────

interface ESPNTeam {
  id: string;
  abbreviation: string;
  displayName: string;
  location: string;
  name: string;
}

interface ProcessedPlayer {
  id: string;
  name: string;
  position: string;
  teamId: number;
  teamName: string;
  imageUrl: string;
  height: number;
  weight: number;
  college: string;
  fantasyScore: number;
  stats2025: Partial<NFLStats>;
}

function extractStatValue(categories: unknown[], statName: string): number {
  if (!Array.isArray(categories)) return 0;
  for (const cat of categories) {
    if (typeof cat !== 'object' || cat === null) continue;
    const c = cat as Record<string, unknown>;
    const names = c['names'];
    const values = c['values'];
    if (!Array.isArray(names) || !Array.isArray(values)) continue;
    const idx = names.indexOf(statName);
    if (idx !== -1 && typeof values[idx] === 'number') {
      return values[idx] as number;
    }
  }
  return 0;
}

function extractStat(splits: unknown, statKey: string): number {
  if (!splits || typeof splits !== 'object') return 0;
  const s = splits as Record<string, unknown>;
  const categories = s['categories'];
  if (!Array.isArray(categories)) return 0;
  return extractStatValue(categories, statKey);
}

async function fetchTeams(): Promise<ESPNTeam[]> {
  console.log('Fetching NFL teams...');
  const url = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams?limit=50';
  const data = await fetchJson(url) as Record<string, unknown>;
  const sports = (data['sports'] as Record<string, unknown>[]) || [];
  const leagues = (sports[0]?.['leagues'] as Record<string, unknown>[]) || [];
  const teamsRaw = (leagues[0]?.['teams'] as Record<string, unknown>[]) || [];
  return teamsRaw.map((t: Record<string, unknown>) => {
    const team = t['team'] as Record<string, unknown>;
    return {
      id: team['id'] as string,
      abbreviation: team['abbreviation'] as string,
      displayName: team['displayName'] as string,
      location: team['location'] as string,
      name: team['name'] as string,
    };
  });
}

async function fetchTeamRoster(teamId: string): Promise<{ id: string; fullName: string; position: string; imageUrl: string; height: number; weight: number; college: string }[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${teamId}/roster`;
  try {
    const data = await fetchJson(url) as Record<string, unknown>;
    const athletes: Record<string, unknown>[] = [];

    // ESPN returns athletes grouped by position group
    const posGroups = data['athletes'] as Record<string, unknown>[] | undefined;
    if (!posGroups) return [];

    for (const group of posGroups) {
      const items = group['items'] as Record<string, unknown>[] | undefined;
      if (!items) continue;
      for (const athlete of items) {
        const pos = (athlete['position'] as Record<string, unknown>)?.['abbreviation'] as string || '';
        // Only include skill positions relevant to fantasy
        if (!['QB', 'RB', 'WR', 'TE', 'K'].includes(pos)) continue;

        const headshot = athlete['headshot'] as Record<string, unknown> | undefined;
        const college = (athlete['college'] as Record<string, unknown>)?.['name'] as string || '';

        athletes.push({
          id: (athlete['id'] as string) || '',
          fullName: (athlete['fullName'] as string) || (athlete['displayName'] as string) || '',
          position: pos,
          imageUrl: (headshot?.['href'] as string) || '',
          height: (athlete['height'] as number) || 0,
          weight: (athlete['weight'] as number) || 0,
          college,
        });
      }
    }
    return athletes as { id: string; fullName: string; position: string; imageUrl: string; height: number; weight: number; college: string }[];
  } catch (err) {
    console.warn(`  Warning: Could not fetch roster for team ${teamId}:`, (err as Error).message);
    return [];
  }
}

async function fetchPlayerStats(athleteId: string, position: string): Promise<Partial<NFLStats>> {
  const url = `https://sports.core.api.espn.com/v2/sports/football/leagues/nfl/seasons/2025/types/2/athletes/${athleteId}/statistics`;
  try {
    const data = await fetchJson(url) as Record<string, unknown>;
    const splits = data['splits'];
    const stats: Partial<NFLStats> = { gamesPlayed: 0 };

    if (position === 'QB') {
      stats.passingYards = extractStat(splits, 'passingYards');
      stats.passingTDs = extractStat(splits, 'passingTouchdowns');
      stats.passingInterceptions = extractStat(splits, 'interceptions');
      stats.passingAttempts = extractStat(splits, 'passingAttempts');
      stats.passingCompletions = extractStat(splits, 'completions');
      stats.rushingYards = extractStat(splits, 'rushingYards');
      stats.rushingTDs = extractStat(splits, 'rushingTouchdowns');
      stats.rushingAttempts = extractStat(splits, 'rushingAttempts');
      stats.gamesPlayed = extractStat(splits, 'gamesPlayed') || extractStat(splits, 'games');
    } else if (position === 'RB') {
      stats.rushingYards = extractStat(splits, 'rushingYards');
      stats.rushingTDs = extractStat(splits, 'rushingTouchdowns');
      stats.rushingAttempts = extractStat(splits, 'rushingAttempts');
      stats.receptions = extractStat(splits, 'receptions');
      stats.receivingYards = extractStat(splits, 'receivingYards');
      stats.receivingTDs = extractStat(splits, 'receivingTouchdowns');
      stats.targets = extractStat(splits, 'receivingTargets');
      stats.gamesPlayed = extractStat(splits, 'gamesPlayed') || extractStat(splits, 'games');
    } else if (position === 'WR' || position === 'TE') {
      stats.receptions = extractStat(splits, 'receptions');
      stats.receivingYards = extractStat(splits, 'receivingYards');
      stats.receivingTDs = extractStat(splits, 'receivingTouchdowns');
      stats.targets = extractStat(splits, 'receivingTargets');
      stats.rushingYards = extractStat(splits, 'rushingYards');
      stats.rushingTDs = extractStat(splits, 'rushingTouchdowns');
      stats.gamesPlayed = extractStat(splits, 'gamesPlayed') || extractStat(splits, 'games');
    } else if (position === 'K') {
      stats.fieldGoalsMade = extractStat(splits, 'fieldGoalsMade');
      stats.fieldGoalsAttempted = extractStat(splits, 'fieldGoalAttempts');
      stats.extraPointsMade = extractStat(splits, 'extraPointsMade');
      stats.extraPointsAttempted = extractStat(splits, 'extraPointAttempts');
      // ESPN may not break out FG distance; approximate from total
      const made = stats.fieldGoalsMade || 0;
      const att = stats.fieldGoalsAttempted || 0;
      // Assume typical distribution: ~60% under 40, 30% 40-49, 10% 50+
      stats.fieldGoals0_39 = Math.round(made * 0.60);
      stats.fieldGoals40_49 = Math.round(made * 0.30);
      stats.fieldGoals50plus = Math.max(0, made - stats.fieldGoals0_39 - stats.fieldGoals40_49);
      stats.gamesPlayed = extractStat(splits, 'gamesPlayed') || extractStat(splits, 'games');
    }

    return stats;
  } catch {
    return {};
  }
}

async function fetchTeamDefenseStats(teamId: string, teamAbbrev: string): Promise<Partial<NFLStats>> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${teamId}/statistics`;
  try {
    const data = await fetchJson(url) as Record<string, unknown>;
    const results = data['results'] as Record<string, unknown> | undefined;
    if (!results) return {};

    const splits = results['splits'];
    const stats: Partial<NFLStats> = {};

    stats.sacks = extractStat(splits, 'sacks');
    stats.defInterceptions = extractStat(splits, 'interceptions');
    stats.defTDs = extractStat(splits, 'defensiveTouchdowns');
    stats.fumbleRecoveries = extractStat(splits, 'fumblesRecovered');
    stats.safeties = extractStat(splits, 'safeties');
    stats.blockedKicks = extractStat(splits, 'blockedKicks') || 0;
    stats.gamesPlayed = 17;

    // Points allowed: look in team stats
    const ptsAllowed = extractStat(splits, 'pointsAgainst') || extractStat(splits, 'pointsAllowed');
    stats.pointsAllowedTotal = ptsAllowed;
    stats.pointsAllowedPerGame = ptsAllowed > 0 ? Math.round((ptsAllowed / 17) * 10) / 10 : 22;

    return stats;
  } catch {
    console.warn(`  Warning: Could not fetch defense stats for ${teamAbbrev}`);
    return {
      sacks: 0,
      defInterceptions: 0,
      defTDs: 0,
      fumbleRecoveries: 0,
      safeties: 0,
      blockedKicks: 0,
      gamesPlayed: 17,
      pointsAllowedPerGame: 22,
      pointsAllowedTotal: 374,
    };
  }
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  console.log('=== NFL Data Fetch Script ===');
  console.log('Fetching 2025 NFL season stats from ESPN API...\n');

  const teams = await fetchTeams();
  console.log(`Found ${teams.length} NFL teams\n`);

  const allPlayers: ProcessedPlayer[] = [];
  const seenPlayerIds = new Set<string>();

  for (let i = 0; i < teams.length; i++) {
    const team = teams[i];
    console.log(`[${i + 1}/${teams.length}] Processing ${team.displayName}...`);

    // Fetch skill players
    const roster = await fetchTeamRoster(team.id);
    console.log(`  Found ${roster.length} skill players`);

    for (const athlete of roster) {
      if (seenPlayerIds.has(athlete.id)) continue;
      seenPlayerIds.add(athlete.id);

      await sleep(100); // Be polite to the API
      const stats = await fetchPlayerStats(athlete.id, athlete.position);
      const fullStats: NFLStats = {
        passingYards: stats.passingYards || 0,
        passingTDs: stats.passingTDs || 0,
        passingInterceptions: stats.passingInterceptions || 0,
        passingAttempts: stats.passingAttempts || 0,
        passingCompletions: stats.passingCompletions || 0,
        rushingYards: stats.rushingYards || 0,
        rushingTDs: stats.rushingTDs || 0,
        rushingAttempts: stats.rushingAttempts || 0,
        receptions: stats.receptions || 0,
        receivingYards: stats.receivingYards || 0,
        receivingTDs: stats.receivingTDs || 0,
        targets: stats.targets || 0,
        fieldGoalsMade: stats.fieldGoalsMade || 0,
        fieldGoalsAttempted: stats.fieldGoalsAttempted || 0,
        fieldGoals0_39: stats.fieldGoals0_39 || 0,
        fieldGoals40_49: stats.fieldGoals40_49 || 0,
        fieldGoals50plus: stats.fieldGoals50plus || 0,
        extraPointsMade: stats.extraPointsMade || 0,
        extraPointsAttempted: stats.extraPointsAttempted || 0,
        sacks: 0, defInterceptions: 0, defTDs: 0,
        fumbleRecoveries: 0, safeties: 0, blockedKicks: 0,
        gamesPlayed: stats.gamesPlayed || 0,
        pointsAllowedTotal: 0, pointsAllowedPerGame: 0,
      };

      const fantasyScore = calcPPRScore(athlete.position, fullStats);

      // Only include players with meaningful stats (at least 1 game)
      if (fullStats.gamesPlayed === 0) continue;

      allPlayers.push({
        id: athlete.id,
        name: athlete.fullName,
        position: athlete.position,
        teamId: parseInt(team.id),
        teamName: team.displayName,
        imageUrl: athlete.imageUrl,
        height: athlete.height,
        weight: athlete.weight,
        college: athlete.college,
        fantasyScore,
        stats2025: fullStats,
      });
    }

    // Add team defense as a "player"
    await sleep(150);
    const defStats = await fetchTeamDefenseStats(team.id, team.abbreviation);
    const fullDefStats: NFLStats = {
      passingYards: 0, passingTDs: 0, passingInterceptions: 0,
      passingAttempts: 0, passingCompletions: 0,
      rushingYards: 0, rushingTDs: 0, rushingAttempts: 0,
      receptions: 0, receivingYards: 0, receivingTDs: 0, targets: 0,
      fieldGoalsMade: 0, fieldGoalsAttempted: 0,
      fieldGoals0_39: 0, fieldGoals40_49: 0, fieldGoals50plus: 0,
      extraPointsMade: 0, extraPointsAttempted: 0,
      sacks: defStats.sacks || 0,
      defInterceptions: defStats.defInterceptions || 0,
      defTDs: defStats.defTDs || 0,
      fumbleRecoveries: defStats.fumbleRecoveries || 0,
      safeties: defStats.safeties || 0,
      blockedKicks: defStats.blockedKicks || 0,
      gamesPlayed: 17,
      pointsAllowedTotal: defStats.pointsAllowedTotal || 374,
      pointsAllowedPerGame: defStats.pointsAllowedPerGame || 22,
    };

    const defFantasyScore = calcPPRScore('DEF', fullDefStats);
    allPlayers.push({
      id: `${team.abbreviation.toLowerCase()}-def`,
      name: `${team.displayName} Defense`,
      position: 'DEF',
      teamId: parseInt(team.id),
      teamName: team.displayName,
      imageUrl: '',
      height: 0,
      weight: 0,
      college: '',
      fantasyScore: defFantasyScore,
      stats2025: fullDefStats,
    });

    await sleep(200);
  }

  // Sort by fantasy score descending
  allPlayers.sort((a, b) => b.fantasyScore - a.fantasyScore);

  const cache = {
    generatedAt: new Date().toISOString(),
    sourceFile: 'ESPN NFL API (2025 season)',
    players: allPlayers,
  };

  fs.writeFileSync(NFL_CACHE_FILE, JSON.stringify(cache, null, 2));

  console.log(`\n=== Done ===`);
  console.log(`Saved ${allPlayers.length} NFL players to ${NFL_CACHE_FILE}`);

  const byPos: Record<string, number> = {};
  for (const p of allPlayers) {
    byPos[p.position] = (byPos[p.position] || 0) + 1;
  }
  console.log('Breakdown:', byPos);
  console.log('\nTop 5 by fantasy score:');
  allPlayers.slice(0, 5).forEach((p, i) =>
    console.log(`  ${i + 1}. ${p.name} (${p.position}) - ${p.fantasyScore} pts`)
  );
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
