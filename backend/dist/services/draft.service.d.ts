import { DraftState } from '../models/draft.model';
import { TeamRoster, RosterSlot } from '../models/team.model';
import { Position } from '../models/player.model';
export declare function createDraft(userTeamIndex?: number): DraftState;
export declare function getDraft(id: string): DraftState | null;
export declare function saveDraft(draft: DraftState): void;
export declare function deleteDraft(id: string): boolean;
export declare function listDrafts(): {
    id: string;
    status: string;
    createdAt: string;
    currentPick: number;
}[];
export declare function getCurrentTeamIndex(draft: DraftState): number;
export declare function isUserTurn(draft: DraftState): boolean;
export declare function makePick(draft: DraftState, playerId: string): DraftState;
export declare function findBestSlotForPlayer(team: TeamRoster, position: Position): RosterSlot | null;
export declare function getUnfilledStartingSlots(team: TeamRoster): RosterSlot[];
