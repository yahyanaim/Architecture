import { Router, Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/authenticate';
import { createRequireActiveUser, ActiveUserRequest } from '../middleware/requireActiveUser';
import { resolveTenant } from '../middleware/resolveTenant';
import { authorizeAdmin } from '../middleware/authorize';
import { userRepository, jobQueue } from '../../infrastructure/repositories/SharedUserRepository';
import { audit } from '../../infrastructure/audit';

// ============================================================================
// Admin Dead-Letter Queue (DLQ) Inspection & Controlled Replay (System Design §4.3).
// Strictly tenant-scoped (`authenticate -> requireActiveUser -> resolveTenant -> authorizeAdmin`)
// and rate-limited to prevent replay storms.
// ============================================================================

const router = Router();
const requireActiveUser = createRequireActiveUser(userRepository);

const dlqReplayLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.setHeader('Retry-After', '60');
    res.status(429).json({ message: 'Too many DLQ replay requests; please slow down.' });
  },
});

router.get('/dead', authenticate, requireActiveUser, resolveTenant, authorizeAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const r = req as ActiveUserRequest;
    const rawLimit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 50;
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, rawLimit), 200) : 50;
    const jobs = await jobQueue.listDeadJobs(limit, r.tenant!.orgId);
    const stats = await jobQueue.getStats();
    res.json({ jobs, stats });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/replay', authenticate, requireActiveUser, resolveTenant, authorizeAdmin, dlqReplayLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const r = req as ActiveUserRequest;
    const id = parseInt(String(req.params.id), 10);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ message: 'Invalid job id' });
      return;
    }
    const replayed = await jobQueue.replayDeadJob(id, r.tenant!.orgId);
    if (!replayed) {
      res.status(404).json({ message: 'Dead job not found in this workspace' });
      return;
    }
    audit('jobs.dlq_replayed', r.account!.id, { orgId: r.tenant!.orgId, jobId: id });
    res.json({ replayed: true, id });
  } catch (err) {
    next(err);
  }
});

export { router as adminJobRoutes };
