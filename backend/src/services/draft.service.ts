import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  DraftState,
  DraftSettings,
  generateSnakeDraftOrder,
  initializePicks,
} from '../models/draft.model';
import { TeamRoster, createEmptyRoster, canFillSlot, RosterSlot } from '../models/team.model';
import { Player } from '../models/player.model';
import { getPlayerById, getNFLPlayerById } from './player.service';
import { Sport, SPORT_CONFIGS } from '../config/sport.config';

const DRAFTS_DIR = path.join(__dirname, '..', 'data', 'drafts');

function ensureDraftsDir(): void {
  if (!fs.existsSync(DRAFTS_DIR)) {
    fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  }
}

export function createDraft(userTeamIndex: number = 0, sport: Sport = 'nba'): DraftState {
  ensureDraftsDir();

  const sportConfig = SPORT_CONFIGS[sport];

  const settings: DraftSettings = {
    numTeams: 4,
    rosterSize: sportConfig.rounds,
    userTeamIndex,
    sport,
  };

  const draftOrder = generateSnakeDraftOrder(settings.numTeams, settings.rosterSize);
  const picks = initializePicks(settings.numTeams, settings.rosterSize, draftOrder);

  const teams: TeamRoster[] = [];
  for (let i = 0; i < settings.numTeams; i++) {
    teams.push(createEmptyRoster(i, i === userTeamIndex, sportConfig.allSlots));
  }

  const draft: DraftState = {
    id: uuidv4(),
    status: 'in_progress',
    settings,
    currentPick: 1,
    draftOrder,
    picks,
    teams,
    draftedPlayerIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  saveDraft(draft);
  return draft;
}

export function getDraft(id: string): DraftState | null {
  const filePath = path.join(DRAFTS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function saveDraft(draft: DraftState): void {
  ensureDraftsDir();
  draft.updatedAt = new Date().toISOString();
  const filePath = path.join(DRAFTS_DIR, `${draft.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(draft, null, 2));
}

export function deleteDraft(id: string): boolean {
  const filePath = path.join(DRAFTS_DIR, `${id}.json`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
}

export function listDrafts(): { id: string; status: string; createdAt: string; currentPick: number; sport: Sport; totalPicks: number }[] {
  ensureDraftsDir();
  const files = fs.readdirSync(DRAFTS_DIR).filter(f => f.endsWith('.json'));
  return files.map(f => {
    const draft: DraftState = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, f), 'utf-8'));
    return {
      id: draft.id,
      status: draft.status,
      createdAt: draft.createdAt,
      currentPick: draft.currentPick,
      sport: draft.settings.sport || 'nba',
      totalPicks: draft.picks.length,
    };
  });
}

export function getCurrentTeamIndex(draft: DraftState): number {
  if (draft.currentPick > draft.picks.length) {
    return -1;
  }
  return draft.draftOrder[draft.currentPick - 1];
}

export function isUserTurn(draft: DraftState): boolean {
  const currentTeamIndex = getCurrentTeamIndex(draft);
  return currentTeamIndex === draft.settings.userTeamIndex;
}

export function makePick(draft: DraftState, playerId: string): DraftState {
  if (draft.status === 'completed') {
    throw new Error('Draft is already completed');
  }

  if (draft.draftedPlayerIds.includes(playerId)) {
    throw new Error('Player has already been drafted');
  }

  const sport = draft.settings.sport || 'nba';
  const player = sport === 'nfl' ? getNFLPlayerById(playerId) : getPlayerById(playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  const currentTeamIndex = getCurrentTeamIndex(draft);
  const team = draft.teams[currentTeamIndex];
  if (!team) {
    throw new Error(`Invalid draft state: no team at index ${currentTeamIndex}`);
  }

  const sportConfig = SPORT_CONFIGS[sport];
  const slot = findBestSlotForPlayer(team, player.position, sportConfig.slotEligibility, sportConfig.allSlots);
  if (!slot) {
    throw new Error('No valid roster slot for this player');
  }

  const rosterSpot = team.roster.find(r => r.slot === slot);
  if (rosterSpot) {
    rosterSpot.playerId = player.id;
    rosterSpot.playerName = player.name;
    rosterSpot.playerPosition = player.position;
  }

  team.totalFantasyScore += player.fantasyScore;

  const pick = draft.picks[draft.currentPick - 1];
  pick.playerId = player.id;
  pick.playerName = player.name;
  pick.playerPosition = player.position;
  pick.fantasyScore = player.fantasyScore;
  pick.timestamp = new Date().toISOString();

  draft.draftedPlayerIds.push(playerId);
  draft.currentPick++;

  if (draft.currentPick > draft.picks.length) {
    draft.status = 'completed';
  }

  saveDraft(draft);
  return draft;
}

export function findBestSlotForPlayer(
  team: TeamRoster,
  position: string,
  eligibilityMap: Record<string, string[]>,
  slotPriority: string[]
): RosterSlot | null {
  for (const slot of slotPriority) {
    const spot = team.roster.find(r => r.slot === slot);
    if (spot && spot.playerId === null && canFillSlot(slot, position, eligibilityMap)) {
      return slot;
    }
  }
  return null;
}

export function getUnfilledStartingSlots(team: TeamRoster, startingSlots: string[]): RosterSlot[] {
  return startingSlots.filter(slot => {
    const spot = team.roster.find(r => r.slot === slot);
    return spot && spot.playerId === null;
  });
}
