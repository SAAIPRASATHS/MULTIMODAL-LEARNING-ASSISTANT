import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

// Server-side Gemini API for tutorial generation
export async function POST(request: NextRequest) {
    try {
        const { topic } = await request.json();

        if (!topic || topic.trim() === '') {
            return NextResponse.json(
                { error: 'Topic is required' },
                { status: 400 }
            );
        }

        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

        if (!apiKey) {
            console.log('No Gemini API key, returning mock response');
            // Return mock response if no API key
            return NextResponse.json({
                title: topic.charAt(0).toUpperCase() + topic.slice(1),
                description: `Learn all about ${topic} in this interactive lesson.`,
                content: `Welcome to this tutorial about ${topic}! This is an important topic that will help you understand key concepts. Let's explore ${topic} step by step. You'll learn the basics first, then practice with examples, and finally test your understanding.`,
                steps: [
                    `Step 1: Understand the basics of ${topic}`,
                    `Step 2: Practice recognizing ${topic} in context`,
                    `Step 3: Try using ${topic} in your own communication`
                ]
            });
        }

        console.log('Generating tutorial with Gemini API for topic:', topic);

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `Create an educational tutorial about: "${topic}"

This is for deaf and mute students learning through a visual learning platform.
Make the content educational, clear, and detailed about the SPECIFIC topic "${topic}".

Respond in this exact JSON format (no markdown, just JSON):
{
  "title": "Clear, specific title about ${topic}",
  "description": "One sentence describing what students will learn about ${topic}",
  "content": "Detailed 4-6 sentence explanation specifically about ${topic}. Include real facts and information. Be thorough and educational about THIS specific topic.",
  "steps": ["Step 1: First specific thing to learn about ${topic}", "Step 2: Next thing about ${topic}", "Step 3: Practice activity for ${topic}"]
}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('Gemini response:', text);

        // Parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                return NextResponse.json({
                    title: parsed.title || topic,
                    description: parsed.description || `Learn about ${topic}`,
                    content: parsed.content || `Tutorial about ${topic}`,
                    steps: parsed.steps || []
                });
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                // Return the raw text if JSON parsing fails
                return NextResponse.json({
                    title: topic.charAt(0).toUpperCase() + topic.slice(1),
                    description: `Learn about ${topic}`,
                    content: text.replace(/```json|```/g, '').trim().slice(0, 1000),
                    steps: []
                });
            }
        }

        // Fallback
        return NextResponse.json({
            title: topic.charAt(0).toUpperCase() + topic.slice(1),
            description: `Learn about ${topic}`,
            content: text.replace(/```json|```/g, '').trim().slice(0, 1000),
            steps: []
        });

    } catch (error) {
        console.error('Tutorial generation error:', error);
        return NextResponse.json(
            { error: 'Failed to generate tutorial' },
            { status: 500 }
        );
    }
}
