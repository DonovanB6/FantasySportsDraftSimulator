import express from 'express';
import cors from 'cors';
import playerRoutes from './routes/player.routes';
import draftRoutes from './routes/draft.routes';
import { initializePlayerData } from './services/player.service';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

initializePlayerData();

app.use('/api/players', playerRoutes);
app.use('/api/draft', draftRoutes);
app.use('/api/drafts', draftRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
