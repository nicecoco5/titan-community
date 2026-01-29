import { Router } from 'express';
import { createComment } from '../controllers/commentController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticateToken, createComment);

export default router;
