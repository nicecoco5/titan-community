import { Router } from 'express';
import { summarizePost } from '../controllers/aiController';
// Optional: Add auth middleware if AI usage should be restricted to logged in users
// import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.post('/summarize', summarizePost);

export default router;
