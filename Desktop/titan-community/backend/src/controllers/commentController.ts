import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const createComment = async (req: AuthRequest, res: Response) => {
    try {
        const { content, postId } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const comment = await prisma.comment.create({
            data: {
                content,
                postId: Number(postId),
                authorId: userId
            },
            include: {
                author: { select: { name: true } }
            }
        });

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ error: 'Error creating comment' });
    }
};
