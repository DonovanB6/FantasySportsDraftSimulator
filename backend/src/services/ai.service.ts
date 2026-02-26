import { Player } from '../models/player.model';
import { RosterSlot, canFillSlot } from '../models/team.model';
import { DraftState } from '../models/draft.model';
import { getAvailablePlayers, getAvailableNFLPlayers } from './player.service';
import { getUnfilledStartingSlots, makePick, getCurrentTeamIndex } from './draft.service';
import { SPORT_CONFIGS } from '../config/sport.config';

export function selectAIPick(draft: DraftState): Player {
  const sport = draft.settings.sport || 'nba';
  const sportConfig = SPORT_CONFIGS[sport];

  const availablePlayers = sport === 'nfl'
    ? getAvailableNFLPlayers(draft.draftedPlayerIds)
    : getAvailablePlayers(draft.draftedPlayerIds);

  if (availablePlayers.length === 0) {
    throw new Error('No available players to pick');
  }

  const currentTeamIndex = getCurrentTeamIndex(draft);
  const team = draft.teams[currentTeamIndex];
  if (!team) {
    throw new Error(`Invalid team index: ${currentTeamIndex}`);
  }

  const unfilledStartingSlots = getUnfilledStartingSlots(team, sportConfig.startingSlots);

  if (unfilledStartingSlots.length > 0) {
    const bestPlayer = findBestPlayerForSlots(availablePlayers, unfilledStartingSlots, sportConfig.slotEligibility);
    if (bestPlayer) {
      return bestPlayer;
    }
  }

  const sortedPlayers = [...availablePlayers].sort((a, b) => b.fantasyScore - a.fantasyScore);
  return sortedPlayers[0];
}

function findBestPlayerForSlots(
  players: Player[],
  unfilledSlots: RosterSlot[],
  eligibilityMap: Record<string, string[]>
): Player | null {
  const sortedPlayers = [...players].sort((a, b) => b.fantasyScore - a.fantasyScore);

  for (const player of sortedPlayers) {
    for (const slot of unfilledSlots) {
      if (canFillSlot(slot, player.position, eligibilityMap)) {
        return player;
      }
    }
  }

  return null;
}

export function executeAIPick(draft: DraftState): DraftState {
  const selectedPlayer = selectAIPick(draft);
  return makePick(draft, selectedPlayer.id);
}

export function executeAllAIPicks(draft: DraftState): DraftState {
  let currentDraft = draft;

  while (
    currentDraft.status === 'in_progress' &&
    getCurrentTeamIndex(currentDraft) !== currentDraft.settings.userTeamIndex
  ) {
    currentDraft = executeAIPick(currentDraft);
  }

  return currentDraft;
}
