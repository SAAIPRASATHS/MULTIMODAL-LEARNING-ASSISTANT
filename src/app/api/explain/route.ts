import { NextRequest, NextResponse } from 'next/server';
import { generateExplanation } from '@/lib/gemini';
import type { ExplanationRequest } from '@/types';

/**
 * POST /api/explain
 * Generate adaptive explanations using Gemini
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as Partial<ExplanationRequest>;

        const {
            concept,
            context = '',
            previousAttempts = 0,
            userLevel = 'beginner',
            preferredFormat = ['text'],
            language = 'en',
        } = body;

        if (!concept) {
            return NextResponse.json(
                { success: false, error: { code: 'MISSING_CONCEPT', message: 'Concept is required' } },
                { status: 400 }
            );
        }

        // Generate adaptive explanation
        const result = await generateExplanation({
            concept,
            context,
            previousAttempts,
            userLevel,
            preferredFormat,
            language,
        });

        return NextResponse.json({
            success: true,
            data: result,
            timestamp: new Date(),
        });

    } catch (error) {
        console.error('Explanation generation error:', error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'GENERATION_ERROR',
                    message: 'Failed to generate explanation'
                }
            },
            { status: 500 }
        );
    }
}
