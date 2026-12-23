import { Router, Request, Response } from 'express';
import {
  createDraft,
  getDraft,
  deleteDraft,
  listDrafts,
  makePick,
  isUserTurn,
  getCurrentTeamIndex,
} from '../services/draft.service';
import { executeAIPick } from '../services/ai.service';
import { getAvailablePlayers, getAvailableNFLPlayers } from '../services/player.service';
import { Sport } from '../config/sport.config';

const router = Router();

const DRAFT_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// The id becomes a file name, so anything but a UUID (such as an encoded "../") is refused.
router.param('id', (_req, res, next, id: string) => {
  if (!DRAFT_ID.test(id)) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }
  next();
});

router.get('/', (_req: Request, res: Response) => {
  const drafts = listDrafts();
  res.json(drafts);
});

router.post('/new', (req: Request, res: Response) => {
  const userTeamIndex = req.body.userTeamIndex ?? 0;
  const sport: Sport = req.body.sport === 'nfl' ? 'nfl' : 'nba';
  const draft = createDraft(userTeamIndex, sport);
  // Don't auto-execute AI picks - let frontend control the pacing
  res.json(draft);
});

router.get('/:id', (req: Request, res: Response) => {
  const draft = getDraft(req.params.id);
  if (!draft) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }
  res.json(draft);
});

router.delete('/:id', (req: Request, res: Response) => {
  const deleted = deleteDraft(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }
  res.json({ message: 'Draft deleted successfully' });
});

router.get('/:id/available', (req: Request, res: Response) => {
  const draft = getDraft(req.params.id);
  if (!draft) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }
  const sport = draft.settings.sport || 'nba';
  const availablePlayers = sport === 'nfl'
    ? getAvailableNFLPlayers(draft.draftedPlayerIds)
    : getAvailablePlayers(draft.draftedPlayerIds);
  res.json(availablePlayers);
});

router.post('/:id/pick', (req: Request, res: Response) => {
  let draft = getDraft(req.params.id);
  if (!draft) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }

  if (!isUserTurn(draft)) {
    res.status(400).json({ error: 'Not your turn' });
    return;
  }

  const { playerId } = req.body;
  if (!playerId) {
    res.status(400).json({ error: 'playerId is required' });
    return;
  }

  try {
    draft = makePick(draft, playerId);
    // Don't auto-execute AI picks - let frontend control the pacing
    res.json(draft);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.post('/:id/auto-pick', (req: Request, res: Response) => {
  let draft = getDraft(req.params.id);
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
    draft = executeAIPick(draft);
    res.json(draft);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

router.get('/:id/status', (req: Request, res: Response) => {
  const draft = getDraft(req.params.id);
  if (!draft) {
    res.status(404).json({ error: 'Draft not found' });
    return;
  }

  res.json({
    id: draft.id,
    status: draft.status,
    currentPick: draft.currentPick,
    currentTeamIndex: getCurrentTeamIndex(draft),
    isUserTurn: isUserTurn(draft),
    totalPicks: draft.picks.length,
  });
});

export default router;
