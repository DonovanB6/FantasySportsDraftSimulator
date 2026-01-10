"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectAIPick = selectAIPick;
exports.executeAIPick = executeAIPick;
exports.executeAllAIPicks = executeAllAIPicks;
const team_model_1 = require("../models/team.model");
const player_service_1 = require("./player.service");
const draft_service_1 = require("./draft.service");
function selectAIPick(draft) {
    const availablePlayers = (0, player_service_1.getAvailablePlayers)(draft.draftedPlayerIds);
    const currentTeamIndex = (0, draft_service_1.getCurrentTeamIndex)(draft);
    const team = draft.teams[currentTeamIndex];
    const unfilledStartingSlots = (0, draft_service_1.getUnfilledStartingSlots)(team);
    if (unfilledStartingSlots.length > 0) {
        const bestPlayer = findBestPlayerForSlots(availablePlayers, unfilledStartingSlots);
        if (bestPlayer) {
            return bestPlayer;
        }
    }
    const sortedPlayers = [...availablePlayers].sort((a, b) => b.fantasyScore - a.fantasyScore);
    return sortedPlayers[0];
}
function findBestPlayerForSlots(players, unfilledSlots) {
    const sortedPlayers = [...players].sort((a, b) => b.fantasyScore - a.fantasyScore);
    for (const player of sortedPlayers) {
        for (const slot of unfilledSlots) {
            if ((0, team_model_1.canFillSlot)(slot, player.position)) {
                return player;
            }
        }
    }
    return null;
}
function executeAIPick(draft) {
    const selectedPlayer = selectAIPick(draft);
    return (0, draft_service_1.makePick)(draft, selectedPlayer.id);
}
function executeAllAIPicks(draft) {
    let currentDraft = draft;
    while (currentDraft.status === 'in_progress' &&
        (0, draft_service_1.getCurrentTeamIndex)(currentDraft) !== currentDraft.settings.userTeamIndex) {
        currentDraft = executeAIPick(currentDraft);
    }
    return currentDraft;
}
//# sourceMappingURL=ai.service.js.map