import { NextRequest, NextResponse } from 'next/server';
import { analyzeFeedbackTrends } from '@/lib/gemini';

/**
 * POST /api/feedback
 * Submit feedback and optionally analyze trends
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, title, description, userId, analyze = false, feedbackItems = [] } = body;

        // If analyze flag is set, analyze feedback trends
        if (analyze && feedbackItems.length > 0) {
            const trends = await analyzeFeedbackTrends(feedbackItems);
            return NextResponse.json({
                success: true,
                data: { trends },
                timestamp: new Date(),
            });
        }

        // Otherwise, submit new feedback
        if (!title || !description) {
            return NextResponse.json(
                { success: false, error: { code: 'MISSING_FIELDS', message: 'Title and description are required' } },
                { status: 400 }
            );
        }

        // In production, this would store in Firebase/database
        const feedbackId = `feedback-${Date.now()}`;

        return NextResponse.json({
            success: true,
            data: {
                id: feedbackId,
                type,
                title,
                description,
                userId,
                status: 'pending',
                createdAt: new Date(),
            },
            timestamp: new Date(),
        });

    } catch (error) {
        console.error('Feedback submission error:', error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'SUBMISSION_ERROR',
                    message: 'Failed to submit feedback'
                }
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/feedback
 * Get feedback history for a user
 */
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                { success: false, error: { code: 'MISSING_USER_ID', message: 'User ID is required' } },
                { status: 400 }
            );
        }

        // In production, this would fetch from Firebase/database
        // For now, return empty array
        return NextResponse.json({
            success: true,
            data: [],
            timestamp: new Date(),
        });

    } catch (error) {
        console.error('Feedback fetch error:', error);

        return NextResponse.json(
            {
                success: false,
                error: {
                    code: 'FETCH_ERROR',
                    message: 'Failed to fetch feedback'
                }
            },
            { status: 500 }
        );
    }
}
