import { Router, Request, Response } from 'express';
import { getAllPlayers, getPlayerById, getPlayersByPosition, regenerateCache } from '../services/player.service';
import { Position } from '../models/player.model';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const position = req.query.position as Position | undefined;

  if (position) {
    const players = getPlayersByPosition(position);
    res.json(players);
  } else {
    const players = getAllPlayers();
    res.json(players);
  }
});

router.get('/:id', (req: Request, res: Response) => {
  const player = getPlayerById(req.params.id);
  if (!player) {
    res.status(404).json({ error: 'Player not found' });
    return;
  }
  res.json(player);
});

router.post('/regenerate-cache', (_req: Request, res: Response) => {
  regenerateCache();
  res.json({ message: 'Cache regenerated successfully' });
});

export default router;
