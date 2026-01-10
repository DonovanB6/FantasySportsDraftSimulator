import { Player, Position } from '../models/player.model';
export declare function initializePlayerData(): void;
export declare function getAllPlayers(): Player[];
export declare function getPlayerById(id: string): Player | undefined;
export declare function getPlayersByPosition(position: Position): Player[];
export declare function getAvailablePlayers(draftedPlayerIds: string[]): Player[];
export declare function regenerateCache(): void;
