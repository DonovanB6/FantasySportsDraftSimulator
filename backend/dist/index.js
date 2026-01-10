"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const player_routes_1 = __importDefault(require("./routes/player.routes"));
const draft_routes_1 = __importDefault(require("./routes/draft.routes"));
const player_service_1 = require("./services/player.service");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
(0, player_service_1.initializePlayerData)();
app.use('/api/players', player_routes_1.default);
app.use('/api/draft', draft_routes_1.default);
app.use('/api/drafts', draft_routes_1.default);
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map