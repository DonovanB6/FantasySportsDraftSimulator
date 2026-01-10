"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSnakeDraftOrder = generateSnakeDraftOrder;
exports.initializePicks = initializePicks;
function generateSnakeDraftOrder(numTeams, numRounds) {
    const order = [];
    for (let round = 0; round < numRounds; round++) {
        const isEvenRound = round % 2 === 0;
        for (let pick = 0; pick < numTeams; pick++) {
            const teamIndex = isEvenRound ? pick : (numTeams - 1 - pick);
            order.push(teamIndex);
        }
    }
    return order;
}
function initializePicks(numTeams, numRounds, draftOrder) {
    const picks = [];
    let overallPick = 1;
    for (let round = 1; round <= numRounds; round++) {
        for (let pickInRound = 1; pickInRound <= numTeams; pickInRound++) {
            const teamIndex = draftOrder[overallPick - 1];
            picks.push({
                round,
                pickInRound,
                overallPick,
                teamIndex,
                playerId: null,
            });
            overallPick++;
        }
    }
    return picks;
}
//# sourceMappingURL=draft.model.js.map