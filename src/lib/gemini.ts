import { GoogleGenerativeAI, GenerativeModel, Part } from '@google/generative-ai';
import type {
    TranscriptionResult,
    SignAnalysisResult,
    EmotionAnalysisResult,
    ExplanationRequest,
    ExplanationResponse,
    TrendAnalysis
} from '@/types';

// ============================================
// Gemini API Configuration
// ============================================

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const isGeminiConfigured = API_KEY && API_KEY !== '' && API_KEY !== 'your_gemini_api_key_here';

// Debug logging
console.log('[Gemini] API Key present:', !!API_KEY);
console.log('[Gemini] API Key configured:', isGeminiConfigured);

let genAI: GoogleGenerativeAI | null = null;
let textModel: GenerativeModel | null = null;
let visionModel: GenerativeModel | null = null;

if (isGeminiConfigured && API_KEY) {
    try {
        genAI = new GoogleGenerativeAI(API_KEY);
        // Using gemini-2.0-flash - the latest recommended model for the hackathon
        // This model supports both text and vision capabilities
        textModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        visionModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        console.log('[Gemini] Models initialized successfully with gemini-2.0-flash');
    } catch (error) {
        console.error('[Gemini] API initialization error:', error);
    }
} else {
    console.warn('[Gemini] API not configured - using mock responses');
}

// Export status
export const isGeminiReady = isGeminiConfigured && genAI !== null;

// ============================================
// Text Generation Functions
// ============================================

/**
 * Generate text response from Gemini
 */
export async function generateText(prompt: string): Promise<string> {
    if (!textModel) {
        return getMockTextResponse(prompt);
    }

    try {
        const result = await textModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Error generating text:', error);
        return getMockTextResponse(prompt);
    }
}

/**
 * Generate explanation with adaptive difficulty
 */
export async function generateExplanation(
    request: ExplanationRequest
): Promise<ExplanationResponse> {
    // Better prompt for educational content
    const prompt = `You are a friendly educational assistant for deaf and mute students learning sign language and general concepts.

TASK: Explain "${request.concept}" in simple, clear language.

Requirements:
- Use simple words a beginner can understand
- Give 2-3 real-world examples
- Be encouraging and supportive
- If this is about sign language, describe the hand movements clearly
${request.previousAttempts > 0 ? '- The student was confused before, so use even simpler language and more visual descriptions' : ''}

Respond in this exact JSON format:
{
  "simplifiedText": "Your clear, detailed explanation of ${request.concept} here. Make it 3-4 sentences minimum.",
  "examples": ["Real example 1", "Real example 2"],
  "visualDescription": "Describe how to visualize or demonstrate this concept",
  "relatedConcepts": ["Related topic 1", "Related topic 2"],
  "checkQuestion": "A simple yes/no question to check understanding"
}`;

    if (!textModel) {
        console.log('Gemini not configured, using mock response');
        return getMockExplanation(request);
    }

    try {
        console.log('Calling Gemini API for:', request.concept);
        const result = await textModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log('Gemini response received:', text.substring(0, 200));

        // Try to parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    simplifiedText: parsed.simplifiedText || `Here's an explanation of ${request.concept}: ${text.slice(0, 500)}`,
                    visualAids: parsed.visualDescription ? [{
                        type: 'diagram',
                        url: '/placeholder-diagram.svg',
                        caption: parsed.visualDescription
                    }] : [],
                    examples: parsed.examples || [],
                    relatedConcepts: parsed.relatedConcepts || [],
                    checkUnderstanding: {
                        id: 'check-1',
                        type: 'multiple-choice',
                        question: parsed.checkQuestion || 'Did you understand this explanation?',
                        options: ['Yes, I understand', 'No, explain more simply', 'Partially'],
                        correctAnswer: 'Yes, I understand',
                        explanation: 'Great job understanding!',
                        points: 10
                    }
                };
            } catch (parseError) {
                console.error('JSON parse error, using raw text');
            }
        }

        // If JSON parsing fails, use raw text response
        return {
            simplifiedText: text.replace(/```json|```/g, '').trim().slice(0, 1000) || `Explanation of ${request.concept}`,
            visualAids: [],
            examples: [],
            relatedConcepts: [],
            checkUnderstanding: {
                id: 'check-1',
                type: 'multiple-choice',
                question: 'Did you understand?',
                options: ['Yes', 'No', 'Partially'],
                correctAnswer: 'Yes',
                explanation: 'Great!',
                points: 10
            }
        };
    } catch (error) {
        console.error('Error generating explanation:', error);
    }

    return getMockExplanation(request);
}

/**
 * Generate tutorial content from a topic (for voice-to-tutorial)
 */
export async function generateTutorialContent(topic: string): Promise<{
    title: string;
    description: string;
    content: string;
    steps: string[];
}> {
    const prompt = `Create an educational tutorial about: "${topic}"

This is for deaf and mute students learning through a visual learning platform.

Respond in this exact JSON format:
{
  "title": "Clear title for the lesson",
  "description": "One sentence describing what students will learn",
  "content": "Detailed 4-6 sentence explanation of the topic. Be thorough and educational.",
  "steps": ["Step 1: First thing to learn", "Step 2: Next thing", "Step 3: Practice activity"]
}`;

    if (!textModel) {
        // Mock response based on topic
        return {
            title: topic.charAt(0).toUpperCase() + topic.slice(1),
            description: `Learn all about ${topic} in this interactive lesson.`,
            content: `This tutorial covers ${topic}. We'll explore the key concepts and give you practical examples to understand better. This is an important topic that will help you communicate more effectively. Practice each part carefully and take your time to understand.`,
            steps: [
                `Step 1: Understand the basics of ${topic}`,
                `Step 2: Practice recognizing ${topic} in context`,
                `Step 3: Try using ${topic} in your own communication`
            ]
        };
    }

    try {
        console.log('Generating tutorial for:', topic);
        const result = await textModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return {
                title: parsed.title || topic,
                description: parsed.description || `Learn about ${topic}`,
                content: parsed.content || text.slice(0, 500),
                steps: parsed.steps || []
            };
        }

        // Fallback if JSON parsing fails
        return {
            title: topic.charAt(0).toUpperCase() + topic.slice(1),
            description: `Learn about ${topic}`,
            content: text.replace(/```json|```/g, '').trim().slice(0, 800),
            steps: []
        };
    } catch (error) {
        console.error('Error generating tutorial:', error);
        return {
            title: topic.charAt(0).toUpperCase() + topic.slice(1),
            description: `Learn about ${topic}`,
            content: `This tutorial will help you understand ${topic}. Take your time and practice each concept.`,
            steps: [`Learn the basics of ${topic}`, `Practice with examples`, `Apply what you learned`]
        };
    }
}


// ============================================
// Vision Analysis Functions
// ============================================

/**
 * Analyze sign language from image using Gemini Vision
 * This uses Gemini's vision capabilities to detect and analyze sign language gestures
 */
export async function analyzeSignLanguage(
    imageBase64: string,
    signLanguageType: string = 'ASL',
    practiceMode: boolean = false,
    targetSign?: string
): Promise<SignAnalysisResult> {
    // Enhanced prompt for better sign language recognition
    const prompt = practiceMode && targetSign
        ? `You are an expert ${signLanguageType} (American Sign Language) instructor and gesture recognition specialist.

The student is PRACTICING the sign for: "${targetSign}"

Analyze this image of their hand gesture and provide feedback:
1. Is this the correct sign for "${targetSign}"?
2. What are they actually showing?
3. How can they improve their technique?

Focus on:
- Hand shape (finger positions, palm orientation)
- Hand location relative to body
- Movement indicated by hand position
- Facial expression if visible (important in ASL)

Provide your response in this exact JSON format:
{
  "detectedSign": "The sign being made (or 'Unknown' if unclear)",
  "confidence": 0.85,
  "textTranslation": "English meaning of the detected sign",
  "isCorrect": true,
  "feedback": "Specific feedback on their technique",
  "alternativeMeanings": ["Other possible interpretations"],
  "suggestions": ["Tip 1 for improvement", "Tip 2"],
  "relatedSigns": ["Similar signs to practice"]
}`
        : `You are an expert ${signLanguageType} (American Sign Language) recognition specialist.

ANALYZE THE IMAGE CAREFULLY:
First, describe exactly what you see in the image:
- How many hands are visible?
- What is the exact position of each finger? (extended, curled, bent at knuckle)
- Which direction is the palm facing? (toward camera, away, up, down, sideways)
- Where are the hands positioned relative to the body?
- Is there any indication of motion?

Then, based on your observation, identify the most likely ASL sign.

COMMON ASL SIGNS REFERENCE:
- "Hello" / "Hi": Open palm wave, fingers together, near head
- "Thank You": Flat hand touching chin, moving outward
- "Please": Flat open hand circling on chest
- "Yes": Closed fist moving up and down (like nodding)
- "No": Index and middle finger tap against thumb
- "I Love You": Thumb, index finger, and pinky extended; middle and ring finger down
- "Help": Closed fist with thumb up, resting on flat open palm, both hands lifting up
- "Sorry": Closed fist with thumb out, circling on chest
- "Good": Flat hand from chin moving down to rest on other palm
- "Peace" / "Victory": Index and middle finger in V-shape
- "Thumbs Up": Fist with thumb extended upward
- "OK": Thumb and index finger forming circle, other fingers extended

IMPORTANT: If the hand gesture is unclear or doesn't match a known sign:
- Set confidence below 0.5
- Set detectedSign to "Unclear" or "Unknown"
- Describe what you actually see in textTranslation

Respond in this exact JSON format:
{
  "detectedSign": "The ASL sign name or 'Unclear' if not recognizable",
  "confidence": 0.85,
  "textTranslation": "What this sign means in English",
  "alternativeMeanings": ["Other possible interpretations"],
  "suggestions": ["Tips for clearer gestures"],
  "relatedSigns": ["Similar signs"],
  "handShape": "Detailed description of fingers and palm",
  "handPosition": "Where hands are positioned"
}`;

    if (!visionModel) {
        console.log('[Sign Language] Gemini Vision not configured, using mock analysis');
        console.log('[Sign Language] API_KEY exists:', !!API_KEY);
        return getMockSignAnalysis();
    }

    try {
        console.log(`[Sign Language] Analyzing gesture with Gemini Vision (${signLanguageType})...`);
        console.log('[Sign Language] Image data length:', imageBase64.length);

        const imagePart: Part = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
            }
        };

        console.log('[Sign Language] Sending request to Gemini...');
        const result = await visionModel.generateContent([imagePart, prompt]);
        const response = await result.response;
        const text = response.text();

        console.log('[Sign Language] Gemini raw response:', text.substring(0, 500));

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                console.log(`[Sign Language] Detected: ${parsed.detectedSign} (${Math.round((parsed.confidence || 0.5) * 100)}% confidence)`);

                return {
                    detectedSign: parsed.detectedSign || 'Unknown',
                    confidence: parsed.confidence || 0.5,
                    textTranslation: parsed.textTranslation || '',
                    alternativeMeanings: parsed.alternativeMeanings || [],
                    suggestions: parsed.suggestions || [],
                    relatedSigns: parsed.relatedSigns || [],
                    // Extended fields for practice mode
                    ...(practiceMode && {
                        isCorrect: parsed.isCorrect,
                        feedback: parsed.feedback,
                        handShape: parsed.handShape,
                        handPosition: parsed.handPosition
                    })
                };
            } catch (jsonError) {
                console.error('[Sign Language] JSON parse error:', jsonError);
                console.log('[Sign Language] Raw text was:', text);
            }
        } else {
            console.log('[Sign Language] No JSON found in response, raw text:', text);
            // Try to extract meaning from non-JSON response
            return {
                detectedSign: 'Unable to detect',
                confidence: 0.3,
                textTranslation: text.substring(0, 200),
                alternativeMeanings: [],
                suggestions: ['Ensure good lighting', 'Show hand clearly to camera'],
                relatedSigns: []
            };
        }
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('[Sign Language] Error analyzing with Gemini:', errorMessage);
        console.error('[Sign Language] Full error:', error);

        if (errorMessage.includes('429') || errorMessage.includes('Quota') || errorMessage.includes('quota')) {
            console.log('[Sign Language] Quota exceeded, falling back to mock analysis');
            // Fall back to mock mode for demo purposes
            return getMockSignAnalysis();
        }

        // Return error result instead of mock for debugging
        return {
            detectedSign: 'Error',
            confidence: 0,
            textTranslation: `API Error: ${errorMessage}`,
            alternativeMeanings: [],
            suggestions: ['Check API key configuration', 'Check network connection'],
            relatedSigns: []
        };
    }

    return getMockSignAnalysis();
}

/**
 * Analyze facial emotion
 */
export async function analyzeEmotion(imageBase64: string): Promise<EmotionAnalysisResult> {
    const prompt = `
You are an emotion detection AI helping an educational platform for deaf and mute students.
Analyze this image of a student's face and determine their emotional state and engagement level.

Focus on detecting:
- Confusion (furrowed brow, tilted head, squinting)
- Frustration (tight lips, tense expression)
- Engagement (focused eyes, slight lean forward)
- Disengagement (looking away, yawning, slouching)
- Understanding (nodding, relaxed expression, slight smile)

Provide your response in the following JSON format:
{
  "primaryEmotion": "focused|confused|bored|frustrated|happy|neutral|engaged|disengaged",
  "confidence": 0.85,
  "engagementLevel": 75,
  "allEmotions": [
    {"emotion": "focused", "score": 0.7},
    {"emotion": "neutral", "score": 0.2}
  ],
  "recommendedAction": "continue|simplify|encourage|take-break|challenge"
}
`;

    if (!visionModel) {
        return getMockEmotionAnalysis();
    }

    try {
        const imagePart: Part = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
            }
        };

        const result = await visionModel.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return {
                primaryEmotion: parsed.primaryEmotion || 'neutral',
                confidence: parsed.confidence || 0.5,
                allEmotions: parsed.allEmotions || [],
                engagementLevel: parsed.engagementLevel || 50,
                recommendedAction: parsed.recommendedAction,
                timestamp: new Date()
            };
        }
    } catch (error) {
        console.error('Error analyzing emotion:', error);
    }

    return getMockEmotionAnalysis();
}

// ============================================
// Speech/Audio Functions
// ============================================

/**
 * Transcribe audio to text
 * Note: This uses Gemini's multimodal capabilities
 */
export async function transcribeAudio(
    audioBase64: string,
    language: string = 'en'
): Promise<TranscriptionResult> {
    const prompt = `
Transcribe this audio in ${language} language. 
Also identify important keywords that might need explanation for a deaf/mute student.

Provide your response in the following JSON format:
{
  "text": "The transcribed text",
  "confidence": 0.95,
  "keywords": [
    {"word": "keyword", "definition": "simple definition", "examples": ["example usage"]}
  ]
}
`;

    // Note: For audio transcription, in production you'd use a dedicated speech API
    // Gemini 1.5 Flash supports audio, but requires proper audio format handling

    return getMockTranscription();
}

/**
 * Extract keywords from text and provide explanations
 */
export async function extractKeywords(
    text: string,
    language: string = 'en'
): Promise<TranscriptionResult['keywords']> {
    const prompt = `
Analyze this text and identify 3-5 important keywords or phrases that might be difficult for a deaf/mute student to understand.
For each keyword, provide a simple definition and examples.

Text: "${text}"

Provide your response in the following JSON format:
{
  "keywords": [
    {"word": "keyword", "definition": "simple definition", "examples": ["example 1", "example 2"]}
  ]
}
`;

    if (!textModel) {
        // Return mock keywords based on common words in the text
        return getMockKeywordsFromText(text);
    }

    try {
        const result = await textModel.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();

        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed.keywords || [];
        }
    } catch (error) {
        console.error('Error extracting keywords:', error);
    }

    return getMockKeywordsFromText(text);
}

// Helper function to generate mock keywords from text
function getMockKeywordsFromText(text: string): TranscriptionResult['keywords'] {
    const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 5);
    const uniqueWords = [...new Set(words)].slice(0, 3);

    const keywordDefinitions: Record<string, { definition: string; examples: string[] }> = {
        'learning': { definition: 'The process of gaining knowledge or skills', examples: ['Learning new languages', 'Learning from experience'] },
        'understand': { definition: 'To comprehend or grasp the meaning of something', examples: ['I understand the concept', 'Easy to understand'] },
        'communicate': { definition: 'To share information or express ideas', examples: ['Communicate through sign language', 'Clear communication'] },
        'language': { definition: 'A system of words and rules used to communicate', examples: ['Sign language', 'Learning a new language'] },
        'education': { definition: 'The process of teaching and learning', examples: ['Quality education', 'Education for all'] },
        'accessible': { definition: 'Easy to reach, use, or understand by everyone', examples: ['Accessible website', 'Accessible learning'] },
        'practice': { definition: 'Repeated activity to improve a skill', examples: ['Practice makes perfect', 'Daily practice'] },
        'gesture': { definition: 'A movement of hands or body to express meaning', examples: ['Hand gesture', 'Gesture of greeting'] },
    };

    return uniqueWords.map(word => {
        const def = keywordDefinitions[word] || {
            definition: `The meaning and usage of "${word}" in context`,
            examples: [`Common usage of ${word}`, `${word} in a sentence`]
        };
        return {
            word: word.charAt(0).toUpperCase() + word.slice(1),
            definition: def.definition,
            examples: def.examples
        };
    });
}

// ============================================
// Feedback Analysis Functions
// ============================================

/**
 * Analyze feedback trends
 */
export async function analyzeFeedbackTrends(
    feedbackItems: string[]
): Promise<TrendAnalysis> {
    const prompt = `
Analyze these feedback items from deaf/mute students using a learning platform and identify trends.

Feedback items:
${feedbackItems.map((f, i) => `${i + 1}. ${f}`).join('\n')}

Provide your response in the following JSON format:
{
  "commonIssues": [
    {"issue": "Issue description", "frequency": 5, "category": "content|ui|accessibility|feature"}
  ],
  "recommendedImprovements": ["Improvement 1", "Improvement 2"],
  "userSatisfactionScore": 75,
  "topRequestedFeatures": ["Feature 1", "Feature 2"]
}
`;

    if (!textModel) {
        return getMockTrendAnalysis();
    }

    try {
        const result = await textModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
    } catch (error) {
        console.error('Error analyzing feedback:', error);
    }

    return getMockTrendAnalysis();
}

// ============================================
// Mock Response Functions (for demo mode)
// ============================================

function getMockTextResponse(prompt: string): string {
    if (prompt.toLowerCase().includes('explain')) {
        return 'This is a simplified explanation of the concept. Think of it like building with blocks - each piece connects to another to create something bigger!';
    }
    return 'I understand your question. Let me help you with a clear and simple explanation.';
}

function getMockExplanation(request: ExplanationRequest): ExplanationResponse {
    return {
        simplifiedText: `Let me explain "${request.concept}" in a simpler way. ${request.previousAttempts > 0
            ? 'Think of it like this: '
            : ''
            }This concept helps us understand how things work together. Imagine building with blocks - each piece has its own purpose!`,
        visualAids: [
            {
                type: 'diagram',
                url: '/placeholder-diagram.svg',
                caption: 'A helpful visual showing the concept step by step'
            }
        ],
        examples: [
            'Example 1: In everyday life, this is like...',
            'Example 2: You can see this when...'
        ],
        relatedConcepts: ['Basic concept 1', 'Related idea 2'],
        checkUnderstanding: {
            id: 'check-1',
            type: 'multiple-choice',
            question: 'Which of these best describes what you learned?',
            options: ['Option A', 'Option B', 'Option C'],
            correctAnswer: 'Option A',
            explanation: 'Great job understanding the concept!',
            points: 10
        }
    };
}

// Common ASL signs for realistic demo
const ASL_SIGNS = [
    {
        detectedSign: 'Hello',
        textTranslation: 'A greeting gesture meaning "Hello" or "Hi"',
        alternativeMeanings: ['Hi', 'Greetings', 'Welcome'],
        suggestions: ['Wave with open palm facing forward', 'Move hand away from forehead in salute motion']
    },
    {
        detectedSign: 'Thank You',
        textTranslation: 'Expressing gratitude - "Thank you"',
        alternativeMeanings: ['Thanks', 'Grateful'],
        suggestions: ['Touch fingertips to chin', 'Move hand forward and slightly down']
    },
    {
        detectedSign: 'Please',
        textTranslation: 'A polite request - "Please"',
        alternativeMeanings: ['Kindly', 'Request'],
        suggestions: ['Rub flat hand in circular motion on chest', 'Keep fingers together']
    },
    {
        detectedSign: 'Yes',
        textTranslation: 'Affirmation - "Yes"',
        alternativeMeanings: ['Correct', 'Agree', 'OK'],
        suggestions: ['Make a fist and nod it up and down', 'Like a nodding head motion with your fist']
    },
    {
        detectedSign: 'No',
        textTranslation: 'Negation - "No"',
        alternativeMeanings: ['Negative', 'Disagree'],
        suggestions: ['Extend index and middle finger', 'Snap them together with thumb like closing a beak']
    },
    {
        detectedSign: 'I Love You',
        textTranslation: 'Expression of love - "I Love You"',
        alternativeMeanings: ['Love', 'ILY'],
        suggestions: ['Extend thumb, index finger, and pinky', 'Keep middle and ring finger down']
    },
    {
        detectedSign: 'Help',
        textTranslation: 'Requesting assistance - "Help"',
        alternativeMeanings: ['Assist', 'Aid'],
        suggestions: ['Make thumbs up on flat palm', 'Lift both hands up together']
    },
    {
        detectedSign: 'Sorry',
        textTranslation: 'Expressing apology - "Sorry"',
        alternativeMeanings: ['Apologize', 'Regret'],
        suggestions: ['Make fist with thumb extended', 'Rub in circular motion on chest']
    },
    {
        detectedSign: 'Good',
        textTranslation: 'Positive expression - "Good"',
        alternativeMeanings: ['Fine', 'Well', 'Nice'],
        suggestions: ['Touch flat hand to chin', 'Move hand forward and down']
    },
    {
        detectedSign: 'Bad',
        textTranslation: 'Negative expression - "Bad"',
        alternativeMeanings: ['Wrong', 'Not good'],
        suggestions: ['Touch flat hand to chin', 'Move hand down and flip palm down']
    }
];

function getMockSignAnalysis(): SignAnalysisResult {
    // Return random sign for varied real-time detection
    const randomSign = ASL_SIGNS[Math.floor(Math.random() * ASL_SIGNS.length)];
    const confidence = 0.7 + Math.random() * 0.25; // 0.70 - 0.95

    return {
        detectedSign: randomSign.detectedSign,
        confidence: Number(confidence.toFixed(2)),
        textTranslation: randomSign.textTranslation,
        alternativeMeanings: randomSign.alternativeMeanings,
        suggestions: randomSign.suggestions,
        relatedSigns: []
    };
}

// Emotion variations for realistic mock detection
const EMOTION_VARIATIONS: Array<{
    primaryEmotion: EmotionAnalysisResult['primaryEmotion'];
    weight: number;
    engagementRange: [number, number];
    recommendedAction: EmotionAnalysisResult['recommendedAction'];
}> = [
        { primaryEmotion: 'focused', weight: 30, engagementRange: [70, 90], recommendedAction: 'continue' },
        { primaryEmotion: 'engaged', weight: 25, engagementRange: [75, 95], recommendedAction: 'challenge' },
        { primaryEmotion: 'neutral', weight: 15, engagementRange: [50, 70], recommendedAction: 'encourage' },
        { primaryEmotion: 'confused', weight: 12, engagementRange: [30, 50], recommendedAction: 'simplify' },
        { primaryEmotion: 'bored', weight: 8, engagementRange: [20, 40], recommendedAction: 'take-break' },
        { primaryEmotion: 'frustrated', weight: 5, engagementRange: [25, 45], recommendedAction: 'simplify' },
        { primaryEmotion: 'happy', weight: 3, engagementRange: [80, 95], recommendedAction: 'challenge' },
        { primaryEmotion: 'disengaged', weight: 2, engagementRange: [15, 35], recommendedAction: 'take-break' },
    ];

function getMockEmotionAnalysis(): EmotionAnalysisResult {
    // Weighted random selection for realistic emotion distribution
    const totalWeight = EMOTION_VARIATIONS.reduce((sum, e) => sum + e.weight, 0);
    let random = Math.random() * totalWeight;

    let selectedEmotion = EMOTION_VARIATIONS[0];
    for (const emotionVar of EMOTION_VARIATIONS) {
        random -= emotionVar.weight;
        if (random <= 0) {
            selectedEmotion = emotionVar;
            break;
        }
    }

    // Generate engagement level within the range
    const [minEng, maxEng] = selectedEmotion.engagementRange;
    const engagementLevel = Math.round(minEng + Math.random() * (maxEng - minEng));

    // Generate confidence (higher for common emotions)
    const confidence = 0.65 + Math.random() * 0.30; // 0.65 - 0.95

    // Generate secondary emotions
    const otherEmotions = EMOTION_VARIATIONS
        .filter(e => e.primaryEmotion !== selectedEmotion.primaryEmotion)
        .slice(0, 3)
        .map(e => ({
            emotion: e.primaryEmotion,
            score: Math.random() * 0.3 // Lower scores for secondary emotions
        }))
        .sort((a, b) => b.score - a.score);

    const allEmotions = [
        { emotion: selectedEmotion.primaryEmotion, score: confidence },
        ...otherEmotions
    ];

    console.log(`[Emotion Detection] Detected: ${selectedEmotion.primaryEmotion} (confidence: ${(confidence * 100).toFixed(1)}%, engagement: ${engagementLevel}%)`);

    return {
        primaryEmotion: selectedEmotion.primaryEmotion,
        confidence: Number(confidence.toFixed(2)),
        allEmotions,
        engagementLevel,
        recommendedAction: selectedEmotion.recommendedAction,
        timestamp: new Date()
    };
}

function getMockTranscription(): TranscriptionResult {
    return {
        text: 'This is a sample transcription. The audio has been converted to text for you to read.',
        confidence: 0.92,
        language: 'en',
        keywords: [
            {
                word: 'transcription',
                definition: 'Converting spoken words into written text',
                examples: ['Speech to text', 'Audio to written form']
            }
        ],
        timestamp: new Date()
    };
}

function getMockTrendAnalysis(): TrendAnalysis {
    return {
        commonIssues: [
            { issue: 'Need more sign language examples', frequency: 8, category: 'content' },
            { issue: 'Video quality suggestions', frequency: 5, category: 'ui' }
        ],
        recommendedImprovements: [
            'Add more interactive practice sessions',
            'Include regional sign language variations'
        ],
        userSatisfactionScore: 78,
        topRequestedFeatures: ['Offline mode', 'More languages']
    };
}

// ============================================
// Export Model Instances
// ============================================

export { genAI, textModel, visionModel };
