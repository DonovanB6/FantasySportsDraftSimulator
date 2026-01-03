import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  DraftState,
  DraftSettings,
  DraftPick,
  generateSnakeDraftOrder,
  initializePicks,
} from '../models/draft.model';
import { TeamRoster, createEmptyRoster, ALL_SLOTS, STARTING_SLOTS, canFillSlot, RosterSlot } from '../models/team.model';
import { Player, Position } from '../models/player.model';
import { getPlayerById } from './player.service';

const DRAFTS_DIR = path.join(__dirname, '..', 'data', 'drafts');

function ensureDraftsDir(): void {
  if (!fs.existsSync(DRAFTS_DIR)) {
    fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  }
}

export function createDraft(userTeamIndex: number = 0): DraftState {
  ensureDraftsDir();

  const settings: DraftSettings = {
    numTeams: 4,
    rosterSize: 13,
    userTeamIndex,
  };

  const draftOrder = generateSnakeDraftOrder(settings.numTeams, settings.rosterSize);
  const picks = initializePicks(settings.numTeams, settings.rosterSize, draftOrder);

  const teams: TeamRoster[] = [];
  for (let i = 0; i < settings.numTeams; i++) {
    teams.push(createEmptyRoster(i, i === userTeamIndex));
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

export function listDrafts(): { id: string; status: string; createdAt: string; currentPick: number }[] {
  ensureDraftsDir();
  const files = fs.readdirSync(DRAFTS_DIR).filter(f => f.endsWith('.json'));
  return files.map(f => {
    const draft: DraftState = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, f), 'utf-8'));
    return {
      id: draft.id,
      status: draft.status,
      createdAt: draft.createdAt,
      currentPick: draft.currentPick,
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

  const player = getPlayerById(playerId);
  if (!player) {
    throw new Error('Player not found');
  }

  const currentTeamIndex = getCurrentTeamIndex(draft);
  const team = draft.teams[currentTeamIndex];

  const slot = findBestSlotForPlayer(team, player.position);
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

export function findBestSlotForPlayer(team: TeamRoster, position: Position): RosterSlot | null {
  const slotPriority: RosterSlot[] = [
    'PG', 'SG', 'SF', 'PF', 'C',
    'G', 'F', 'UTIL',
    'BE1', 'BE2', 'BE3', 'BE4', 'BE5',
  ];

  for (const slot of slotPriority) {
    const spot = team.roster.find(r => r.slot === slot);
    if (spot && spot.playerId === null && canFillSlot(slot, position)) {
      return slot;
    }
  }

  return null;
}

export function getUnfilledStartingSlots(team: TeamRoster): RosterSlot[] {
  return STARTING_SLOTS.filter(slot => {
    const spot = team.roster.find(r => r.slot === slot);
    return spot && spot.playerId === null;
  });
}
