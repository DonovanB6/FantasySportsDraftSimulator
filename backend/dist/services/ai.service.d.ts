import { Player } from '../models/player.model';
import { DraftState } from '../models/draft.model';
export declare function selectAIPick(draft: DraftState): Player;
export declare function executeAIPick(draft: DraftState): DraftState;
export declare function executeAllAIPicks(draft: DraftState): DraftState;
