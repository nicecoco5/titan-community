import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

// Get all posts (with search)
export const getPosts = async (req: Request, res: Response) => {
    try {
        const { search, category } = req.query;

        const where: any = {};

        if (search) {
            where.OR = [
                { title: { contains: String(search), mode: 'insensitive' } },
                { content: { contains: String(search), mode: 'insensitive' } },
            ];
        }

        if (category && category !== 'All') {
            where.category = String(category);
        }

        const posts = await prisma.post.findMany({
            where,
            include: {
                author: { select: { name: true, email: true } },
                _count: { select: { comments: true, likes: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching posts' });
    }
};

// Get single post
export const getPostById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const post = await prisma.post.findUnique({
            where: { id: Number(id) },
            include: {
                author: { select: { name: true, email: true } },
                comments: {
                    include: { author: { select: { name: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                _count: { select: { likes: true } }
            }
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching post' });
    }
};

// Create post
export const createPost = async (req: AuthRequest, res: Response) => {
    try {
        const { title, content, category } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const post = await prisma.post.create({
            data: {
                title,
                content,
                category,
                authorId: userId
            }
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ error: 'Error creating post' });
    }
};

// Toggle like
export const toggleLike = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const postId = Number(id);

        const existingLike = await prisma.like.findUnique({
            where: {
                postId_userId: {
                    postId,
                    userId
                }
            }
        });

        if (existingLike) {
            await prisma.like.delete({
                where: { id: existingLike.id }
            });
            return res.json({ liked: false });
        } else {
            await prisma.like.create({
                data: {
                    postId,
                    userId
                }
            });
            return res.json({ liked: true });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error toggling like' });
    }
};
