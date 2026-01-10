"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SLOT_ELIGIBILITY = exports.ALL_SLOTS = exports.BENCH_SLOTS = exports.STARTING_SLOTS = void 0;
exports.createEmptyRoster = createEmptyRoster;
exports.canFillSlot = canFillSlot;
exports.STARTING_SLOTS = ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'UTIL'];
exports.BENCH_SLOTS = ['BE1', 'BE2', 'BE3', 'BE4', 'BE5'];
exports.ALL_SLOTS = [...exports.STARTING_SLOTS, ...exports.BENCH_SLOTS];
exports.SLOT_ELIGIBILITY = {
    'PG': ['PG', 'G'],
    'SG': ['SG', 'G', 'GF'],
    'SF': ['SF', 'F', 'GF'],
    'PF': ['PF', 'F', 'FC'],
    'C': ['C', 'FC'],
    'G': ['PG', 'SG', 'G', 'GF'],
    'F': ['SF', 'PF', 'F', 'GF', 'FC'],
    'UTIL': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
    'BE1': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
    'BE2': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
    'BE3': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
    'BE4': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
    'BE5': ['PG', 'SG', 'SF', 'PF', 'C', 'G', 'F', 'GF', 'FC'],
};
function createEmptyRoster(teamIndex, isUser) {
    const roster = exports.ALL_SLOTS.map(slot => ({
        slot,
        playerId: null,
    }));
    return {
        teamIndex,
        teamName: isUser ? 'Your Team' : `Computer ${teamIndex}`,
        isUser,
        roster,
        totalFantasyScore: 0,
    };
}
function canFillSlot(slot, position) {
    return exports.SLOT_ELIGIBILITY[slot].includes(position);
}
//# sourceMappingURL=team.model.js.map