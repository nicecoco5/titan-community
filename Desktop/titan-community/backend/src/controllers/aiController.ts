import { Request, Response } from 'express';
// @ts-ignore
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY || '';

export const summarizePost = async (req: Request, res: Response) => {
    try {
        const { content } = req.body;

        if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
            return res.json({ summary: "AI Summary is not available (Missing API Key). \n- Point 1\n- Point 2\n- Point 3" });
        }

        const ai = new GoogleGenAI({ apiKey });
        const result = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: `다음 비즈니스 게시물을 전문적인 어조로 3개의 불렛 포인트로 요약해줘: ${content}`
        });
        const summary = result.text || "No summary generated";

        res.json({ summary });
    } catch (error) {
        console.error('AI Error:', error);
        res.status(500).json({ error: 'Error generating summary' });
    }
};
