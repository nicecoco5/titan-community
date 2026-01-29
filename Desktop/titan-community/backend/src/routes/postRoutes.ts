import { Router } from 'express';
import { getPosts, getPostById, createPost, toggleLike } from '../controllers/postController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', authenticateToken, createPost);
router.put('/:id/like', authenticateToken, toggleLike);

export default router;
