/**
 * Real Sign Language Detection using MediaPipe Hands
 * This module provides real hand detection and sign classification
 */

import type { SignAnalysisResult } from '@/types';

// MediaPipe Hands CDN
const MEDIAPIPE_HANDS_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240';

// Global state
let handsInstance: any = null;
let isInitialized = false;
let isInitializing = false;
let lastLandmarks: number[][] | null = null;

// Sign definitions based on hand landmarks
// Each sign is defined by expected finger states and hand orientation
interface SignDefinition {
    name: string;
    translation: string;
    check: (landmarks: number[][]) => number; // Returns confidence 0-1
}

/**
 * Calculate distance between two landmarks
 */
function distance(p1: number[], p2: number[]): number {
    return Math.sqrt(
        Math.pow(p1[0] - p2[0], 2) +
        Math.pow(p1[1] - p2[1], 2) +
        Math.pow(p1[2] - p2[2], 2)
    );
}

/**
 * Check if a finger is extended (pointing up)
 * Finger indices: thumb(1-4), index(5-8), middle(9-12), ring(13-16), pinky(17-20)
 */
function isFingerExtended(landmarks: number[][], fingerTip: number, fingerMcp: number): boolean {
    // Finger is extended if tip is higher (lower y value) than MCP joint
    return landmarks[fingerTip][1] < landmarks[fingerMcp][1];
}

/**
 * Check if finger is curled
 */
function isFingerCurled(landmarks: number[][], fingerTip: number, fingerPip: number): boolean {
    // Finger is curled if tip is below PIP joint
    return landmarks[fingerTip][1] > landmarks[fingerPip][1];
}

// Define ASL signs using landmark analysis
const SIGN_DEFINITIONS: SignDefinition[] = [
    {
        name: 'I Love You',
        translation: 'Expression of love - thumb, index, and pinky extended',
        check: (lm) => {
            const thumbUp = lm[4][1] < lm[3][1]; // Thumb extended
            const indexUp = isFingerExtended(lm, 8, 5);
            const middleDown = isFingerCurled(lm, 12, 10);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyUp = isFingerExtended(lm, 20, 17);

            const score = (thumbUp ? 0.2 : 0) + (indexUp ? 0.2 : 0) +
                (middleDown ? 0.2 : 0) + (ringDown ? 0.2 : 0) +
                (pinkyUp ? 0.2 : 0);
            return score;
        }
    },
    {
        name: 'Peace',
        translation: 'Victory sign - index and middle finger in V shape',
        check: (lm) => {
            const indexUp = isFingerExtended(lm, 8, 5);
            const middleUp = isFingerExtended(lm, 12, 9);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyDown = isFingerCurled(lm, 20, 18);

            const score = (indexUp ? 0.25 : 0) + (middleUp ? 0.25 : 0) +
                (ringDown ? 0.25 : 0) + (pinkyDown ? 0.25 : 0);
            return score;
        }
    },
    {
        name: 'Thumbs Up',
        translation: 'Positive gesture - thumb up, fingers closed',
        check: (lm) => {
            const thumbUp = lm[4][1] < lm[2][1]; // Thumb much higher than base
            const indexDown = isFingerCurled(lm, 8, 6);
            const middleDown = isFingerCurled(lm, 12, 10);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyDown = isFingerCurled(lm, 20, 18);

            const score = (thumbUp ? 0.3 : 0) + (indexDown ? 0.175 : 0) +
                (middleDown ? 0.175 : 0) + (ringDown ? 0.175 : 0) +
                (pinkyDown ? 0.175 : 0);
            return score;
        }
    },
    {
        name: 'OK',
        translation: 'OK sign - thumb and index forming circle',
        check: (lm) => {
            const thumbIndexClose = distance(lm[4], lm[8]) < 0.1;
            const middleUp = isFingerExtended(lm, 12, 9);
            const ringUp = isFingerExtended(lm, 16, 13);
            const pinkyUp = isFingerExtended(lm, 20, 17);

            const score = (thumbIndexClose ? 0.4 : 0) + (middleUp ? 0.2 : 0) +
                (ringUp ? 0.2 : 0) + (pinkyUp ? 0.2 : 0);
            return score;
        }
    },
    {
        name: 'Open Hand',
        translation: 'All fingers extended - Hello/Stop gesture',
        check: (lm) => {
            const indexUp = isFingerExtended(lm, 8, 5);
            const middleUp = isFingerExtended(lm, 12, 9);
            const ringUp = isFingerExtended(lm, 16, 13);
            const pinkyUp = isFingerExtended(lm, 20, 17);

            const score = (indexUp ? 0.25 : 0) + (middleUp ? 0.25 : 0) +
                (ringUp ? 0.25 : 0) + (pinkyUp ? 0.25 : 0);
            return score;
        }
    },
    {
        name: 'Fist',
        translation: 'Closed fist - Power/Yes gesture',
        check: (lm) => {
            const indexDown = isFingerCurled(lm, 8, 6);
            const middleDown = isFingerCurled(lm, 12, 10);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyDown = isFingerCurled(lm, 20, 18);

            const score = (indexDown ? 0.25 : 0) + (middleDown ? 0.25 : 0) +
                (ringDown ? 0.25 : 0) + (pinkyDown ? 0.25 : 0);
            return score;
        }
    },
    {
        name: 'Point',
        translation: 'Pointing gesture - index finger extended',
        check: (lm) => {
            const indexUp = isFingerExtended(lm, 8, 5);
            const middleDown = isFingerCurled(lm, 12, 10);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyDown = isFingerCurled(lm, 20, 18);

            const score = (indexUp ? 0.4 : 0) + (middleDown ? 0.2 : 0) +
                (ringDown ? 0.2 : 0) + (pinkyDown ? 0.2 : 0);
            return score;
        }
    },
    {
        name: 'Rock On',
        translation: 'Rock gesture - index and pinky extended',
        check: (lm) => {
            const indexUp = isFingerExtended(lm, 8, 5);
            const middleDown = isFingerCurled(lm, 12, 10);
            const ringDown = isFingerCurled(lm, 16, 14);
            const pinkyUp = isFingerExtended(lm, 20, 17);

            const score = (indexUp ? 0.25 : 0) + (middleDown ? 0.25 : 0) +
                (ringDown ? 0.25 : 0) + (pinkyUp ? 0.25 : 0);
            return score;
        }
    }
];

/**
 * Classify hand landmarks into a sign
 */
function classifySign(landmarks: number[][]): SignAnalysisResult {
    if (!landmarks || landmarks.length !== 21) {
        return {
            detectedSign: 'No Hand Detected',
            confidence: 0,
            textTranslation: 'Please show your hand clearly to the camera',
            alternativeMeanings: [],
            suggestions: ['Ensure good lighting', 'Hold hand steady'],
            relatedSigns: []
        };
    }

    // Find best matching sign
    let bestSign = SIGN_DEFINITIONS[0];
    let bestScore = 0;

    for (const sign of SIGN_DEFINITIONS) {
        const score = sign.check(landmarks);
        if (score > bestScore) {
            bestScore = score;
            bestSign = sign;
        }
    }

    // Only report if confidence is high enough
    if (bestScore < 0.6) {
        return {
            detectedSign: 'Analyzing...',
            confidence: bestScore,
            textTranslation: 'Hold your gesture steady for detection',
            alternativeMeanings: [],
            suggestions: ['Make gesture more distinct', 'Ensure fingers are clearly visible'],
            relatedSigns: []
        };
    }

    return {
        detectedSign: bestSign.name,
        confidence: Math.min(bestScore + 0.1, 0.98), // Boost confidence slightly
        textTranslation: bestSign.translation,
        alternativeMeanings: [],
        suggestions: ['Keep hand steady for better accuracy'],
        relatedSigns: [] // Empty for now - would need SignAnimation objects
    };
}

/**
 * Initialize MediaPipe Hands
 */
export async function initializeMediaPipe(): Promise<boolean> {
    if (isInitialized) return true;
    if (isInitializing) return false;

    isInitializing = true;
    console.log('[SignDetection] Initializing MediaPipe Hands...');

    return new Promise((resolve) => {
        // Load MediaPipe script
        const script = document.createElement('script');
        script.src = `${MEDIAPIPE_HANDS_CDN}/hands.js`;
        script.async = true;

        script.onload = () => {
            try {
                const Hands = (window as any).Hands;
                if (!Hands) {
                    console.error('[SignDetection] Hands class not found');
                    resolve(false);
                    return;
                }

                handsInstance = new Hands({
                    locateFile: (file: string) => `${MEDIAPIPE_HANDS_CDN}/${file}`
                });

                handsInstance.setOptions({
                    maxNumHands: 1,
                    modelComplexity: 1,
                    minDetectionConfidence: 0.7,
                    minTrackingConfidence: 0.5
                });

                handsInstance.onResults((results: any) => {
                    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
                        lastLandmarks = results.multiHandLandmarks[0].map((lm: any) => [lm.x, lm.y, lm.z]);
                    } else {
                        lastLandmarks = null;
                    }
                });

                isInitialized = true;
                isInitializing = false;
                console.log('[SignDetection] MediaPipe Hands initialized successfully');
                resolve(true);
            } catch (error) {
                console.error('[SignDetection] Error initializing:', error);
                isInitializing = false;
                resolve(false);
            }
        };

        script.onerror = () => {
            console.error('[SignDetection] Failed to load MediaPipe script');
            isInitializing = false;
            resolve(false);
        };

        document.head.appendChild(script);
    });
}

/**
 * Analyze a video frame for sign language
 */
export async function analyzeFrameForSign(video: HTMLVideoElement): Promise<SignAnalysisResult> {
    if (!isInitialized || !handsInstance) {
        // Try to initialize
        const success = await initializeMediaPipe();
        if (!success) {
            return {
                detectedSign: 'Initializing...',
                confidence: 0,
                textTranslation: 'Loading hand detection...',
                alternativeMeanings: [],
                suggestions: [],
                relatedSigns: []
            };
        }
    }

    try {
        // Send frame to MediaPipe
        await handsInstance.send({ image: video });

        // Wait a brief moment for processing
        await new Promise(resolve => setTimeout(resolve, 50));

        // Classify the detected landmarks
        return classifySign(lastLandmarks as number[][]);
    } catch (error) {
        console.error('[SignDetection] Analysis error:', error);
        return {
            detectedSign: 'Error',
            confidence: 0,
            textTranslation: 'Failed to analyze frame',
            alternativeMeanings: [],
            suggestions: ['Try again'],
            relatedSigns: []
        };
    }
}

/**
 * Check if MediaPipe is ready
 */
export function isMediaPipeReady(): boolean {
    return isInitialized;
}

/**
 * Get current landmarks
 */
export function getCurrentLandmarks(): number[][] | null {
    return lastLandmarks;
}
