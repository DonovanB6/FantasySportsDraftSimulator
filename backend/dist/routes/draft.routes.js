"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const draft_service_1 = require("../services/draft.service");
const ai_service_1 = require("../services/ai.service");
const player_service_1 = require("../services/player.service");
const router = (0, express_1.Router)();
const DRAFT_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
// The id becomes a file name, so anything but a UUID (such as an encoded "../") is refused.
router.param('id', (_req, res, next, id) => {
    if (!DRAFT_ID.test(id)) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    next();
});
router.get('/', (_req, res) => {
    const drafts = (0, draft_service_1.listDrafts)();
    res.json(drafts);
});
router.post('/new', (req, res) => {
    const userTeamIndex = req.body.userTeamIndex ?? 0;
    const draft = (0, draft_service_1.createDraft)(userTeamIndex);
    // Don't auto-execute AI picks - let frontend control the pacing
    res.json(draft);
});
router.get('/:id', (req, res) => {
    const draft = (0, draft_service_1.getDraft)(req.params.id);
    if (!draft) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    res.json(draft);
});
router.delete('/:id', (req, res) => {
    const deleted = (0, draft_service_1.deleteDraft)(req.params.id);
    if (!deleted) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    res.json({ message: 'Draft deleted successfully' });
});
router.get('/:id/available', (req, res) => {
    const draft = (0, draft_service_1.getDraft)(req.params.id);
    if (!draft) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    const availablePlayers = (0, player_service_1.getAvailablePlayers)(draft.draftedPlayerIds);
    res.json(availablePlayers);
});
router.post('/:id/pick', (req, res) => {
    let draft = (0, draft_service_1.getDraft)(req.params.id);
    if (!draft) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    if (!(0, draft_service_1.isUserTurn)(draft)) {
        res.status(400).json({ error: 'Not your turn' });
        return;
    }
    const { playerId } = req.body;
    if (!playerId) {
        res.status(400).json({ error: 'playerId is required' });
        return;
    }
    try {
        draft = (0, draft_service_1.makePick)(draft, playerId);
        // Don't auto-execute AI picks - let frontend control the pacing
        res.json(draft);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
router.post('/:id/auto-pick', (req, res) => {
    let draft = (0, draft_service_1.getDraft)(req.params.id);
    if (!draft) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    if (draft.status === 'completed') {
        res.status(400).json({ error: 'Draft is already completed' });
        return;
    }
    try {
        // Execute only a single AI pick - let frontend control the pacing
        draft = (0, ai_service_1.executeAIPick)(draft);
        res.json(draft);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
router.get('/:id/status', (req, res) => {
    const draft = (0, draft_service_1.getDraft)(req.params.id);
    if (!draft) {
        res.status(404).json({ error: 'Draft not found' });
        return;
    }
    res.json({
        id: draft.id,
        status: draft.status,
        currentPick: draft.currentPick,
        currentTeamIndex: (0, draft_service_1.getCurrentTeamIndex)(draft),
        isUserTurn: (0, draft_service_1.isUserTurn)(draft),
        totalPicks: draft.picks.length,
    });
});
exports.default = router;
//# sourceMappingURL=draft.routes.js.map