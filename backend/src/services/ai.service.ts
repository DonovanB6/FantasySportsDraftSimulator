import { Player } from '../models/player.model';
import { TeamRoster, RosterSlot, SLOT_ELIGIBILITY, canFillSlot } from '../models/team.model';
import { DraftState } from '../models/draft.model';
import { getAvailablePlayers } from './player.service';
import { getUnfilledStartingSlots, makePick, getCurrentTeamIndex } from './draft.service';

export function selectAIPick(draft: DraftState): Player {
  const availablePlayers = getAvailablePlayers(draft.draftedPlayerIds);
  const currentTeamIndex = getCurrentTeamIndex(draft);
  const team = draft.teams[currentTeamIndex];

  const unfilledStartingSlots = getUnfilledStartingSlots(team);

  if (unfilledStartingSlots.length > 0) {
    const bestPlayer = findBestPlayerForSlots(availablePlayers, unfilledStartingSlots);
    if (bestPlayer) {
      return bestPlayer;
    }
  }

  const sortedPlayers = [...availablePlayers].sort((a, b) => b.fantasyScore - a.fantasyScore);
  return sortedPlayers[0];
}

function findBestPlayerForSlots(players: Player[], unfilledSlots: RosterSlot[]): Player | null {
  const sortedPlayers = [...players].sort((a, b) => b.fantasyScore - a.fantasyScore);

  for (const player of sortedPlayers) {
    for (const slot of unfilledSlots) {
      if (canFillSlot(slot, player.position)) {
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
