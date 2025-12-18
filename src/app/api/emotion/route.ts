import { NextRequest, NextResponse } from 'next/server';
import { analyzeEmotion } from '@/lib/gemini';

/**
 * POST /api/emotion
 * Analyze facial emotion from an image
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { image } = body;

        if (!image) {
            return NextResponse.json(
                { success: false, error: { code: 'MISSING_IMAGE', message: 'Image data is required' } },
                { status: 400 }
            );
        }

        // Analyze the facial emotion
        const result = await analyzeEmotion(image);

        return NextResponse.json({
            success: true,
            data: result,
            timestamp: new Date(),
        });

    } catch (error) {
        console.error('Emotion analysis error:', error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'ANALYSIS_ERROR',
                    message: 'Failed to analyze facial emotion'
                }
            },
            { status: 500 }
        );
    }
}
