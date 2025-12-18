import { NextRequest, NextResponse } from 'next/server';
import { analyzeSignLanguage } from '@/lib/gemini';

/**
 * POST /api/sign
 * Analyze sign language from an uploaded image
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { image, signLanguageType = 'ASL' } = body;

        if (!image) {
            return NextResponse.json(
                { success: false, error: { code: 'MISSING_IMAGE', message: 'Image data is required' } },
                { status: 400 }
            );
        }

        // Analyze the sign language gesture
        const result = await analyzeSignLanguage(image, signLanguageType);

        return NextResponse.json({
            success: true,
            data: result,
            timestamp: new Date(),
        });

    } catch (error) {
        console.error('Sign language analysis error:', error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'ANALYSIS_ERROR',
                    message: 'Failed to analyze sign language gesture'
                }
            },
            { status: 500 }
        );
    }
}
