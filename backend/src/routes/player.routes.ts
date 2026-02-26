import { Router, Request, Response } from 'express';
import {
  getAllPlayers, getPlayerById, getPlayersByPosition, regenerateCache,
  getAllNFLPlayers, getNFLPlayerById, getNFLPlayersByPosition,
} from '../services/player.service';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const sport = req.query.sport as string | undefined;
  const position = req.query.position as string | undefined;

  if (sport === 'nfl') {
    const players = position ? getNFLPlayersByPosition(position) : getAllNFLPlayers();
    res.json(players);
  } else {
    const players = position ? getPlayersByPosition(position) : getAllPlayers();
    res.json(players);
  }
});

router.get('/:id', (req: Request, res: Response) => {
  const sport = req.query.sport as string | undefined;
  const player = sport === 'nfl'
    ? getNFLPlayerById(req.params.id)
    : getPlayerById(req.params.id);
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
