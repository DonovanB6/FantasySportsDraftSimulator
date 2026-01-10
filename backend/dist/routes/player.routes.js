"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const player_service_1 = require("../services/player.service");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    const position = req.query.position;
    if (position) {
        const players = (0, player_service_1.getPlayersByPosition)(position);
        res.json(players);
    }
    else {
        const players = (0, player_service_1.getAllPlayers)();
        res.json(players);
    }
});
router.get('/:id', (req, res) => {
    const player = (0, player_service_1.getPlayerById)(req.params.id);
    if (!player) {
        res.status(404).json({ error: 'Player not found' });
        return;
    }
    res.json(player);
});
router.post('/regenerate-cache', (_req, res) => {
    (0, player_service_1.regenerateCache)();
    res.json({ message: 'Cache regenerated successfully' });
});
exports.default = router;
//# sourceMappingURL=player.routes.js.map