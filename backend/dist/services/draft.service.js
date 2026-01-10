"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDraft = createDraft;
exports.getDraft = getDraft;
exports.saveDraft = saveDraft;
exports.deleteDraft = deleteDraft;
exports.listDrafts = listDrafts;
exports.getCurrentTeamIndex = getCurrentTeamIndex;
exports.isUserTurn = isUserTurn;
exports.makePick = makePick;
exports.findBestSlotForPlayer = findBestSlotForPlayer;
exports.getUnfilledStartingSlots = getUnfilledStartingSlots;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const uuid_1 = require("uuid");
const draft_model_1 = require("../models/draft.model");
const team_model_1 = require("../models/team.model");
const player_service_1 = require("./player.service");
const DRAFTS_DIR = path.join(__dirname, '..', 'data', 'drafts');
function ensureDraftsDir() {
    if (!fs.existsSync(DRAFTS_DIR)) {
        fs.mkdirSync(DRAFTS_DIR, { recursive: true });
    }
}
function createDraft(userTeamIndex = 0) {
    ensureDraftsDir();
    const settings = {
        numTeams: 4,
        rosterSize: 13,
        userTeamIndex,
    };
    const draftOrder = (0, draft_model_1.generateSnakeDraftOrder)(settings.numTeams, settings.rosterSize);
    const picks = (0, draft_model_1.initializePicks)(settings.numTeams, settings.rosterSize, draftOrder);
    const teams = [];
    for (let i = 0; i < settings.numTeams; i++) {
        teams.push((0, team_model_1.createEmptyRoster)(i, i === userTeamIndex));
    }
    const draft = {
        id: (0, uuid_1.v4)(),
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
function getDraft(id) {
    const filePath = path.join(DRAFTS_DIR, `${id}.json`);
    if (!fs.existsSync(filePath)) {
        return null;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}
function saveDraft(draft) {
    ensureDraftsDir();
    draft.updatedAt = new Date().toISOString();
    const filePath = path.join(DRAFTS_DIR, `${draft.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(draft, null, 2));
}
function deleteDraft(id) {
    const filePath = path.join(DRAFTS_DIR, `${id}.json`);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
    }
    return false;
}
function listDrafts() {
    ensureDraftsDir();
    const files = fs.readdirSync(DRAFTS_DIR).filter(f => f.endsWith('.json'));
    return files.map(f => {
        const draft = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, f), 'utf-8'));
        return {
            id: draft.id,
            status: draft.status,
            createdAt: draft.createdAt,
            currentPick: draft.currentPick,
        };
    });
}
function getCurrentTeamIndex(draft) {
    if (draft.currentPick > draft.picks.length) {
        return -1;
    }
    return draft.draftOrder[draft.currentPick - 1];
}
function isUserTurn(draft) {
    const currentTeamIndex = getCurrentTeamIndex(draft);
    return currentTeamIndex === draft.settings.userTeamIndex;
}
function makePick(draft, playerId) {
    if (draft.status === 'completed') {
        throw new Error('Draft is already completed');
    }
    if (draft.draftedPlayerIds.includes(playerId)) {
        throw new Error('Player has already been drafted');
    }
    const player = (0, player_service_1.getPlayerById)(playerId);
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
function findBestSlotForPlayer(team, position) {
    const slotPriority = [
        'PG', 'SG', 'SF', 'PF', 'C',
        'G', 'F', 'UTIL',
        'BE1', 'BE2', 'BE3', 'BE4', 'BE5',
    ];
    for (const slot of slotPriority) {
        const spot = team.roster.find(r => r.slot === slot);
        if (spot && spot.playerId === null && (0, team_model_1.canFillSlot)(slot, position)) {
            return slot;
        }
    }
    return null;
}
function getUnfilledStartingSlots(team) {
    return team_model_1.STARTING_SLOTS.filter(slot => {
        const spot = team.roster.find(r => r.slot === slot);
        return spot && spot.playerId === null;
    });
}
//# sourceMappingURL=draft.service.js.map