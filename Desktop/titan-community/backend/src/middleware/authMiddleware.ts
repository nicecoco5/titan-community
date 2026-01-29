import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: { userId: number };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = (authHeader && authHeader.split(' ')[1]) || req.cookies.token;

    if (!token) {
        return res.status(401).json({ error: 'Access denied' });
    }

    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing");
        return res.status(500).json({ error: 'Server configuration error' });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET) as { userId: number };
        req.user = verified;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Invalid token' });
    }
};
