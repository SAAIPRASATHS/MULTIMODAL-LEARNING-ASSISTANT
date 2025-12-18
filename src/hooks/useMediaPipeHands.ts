/**
 * MediaPipe Hands Hook
 * React hook for real-time hand landmark detection using MediaPipe.
 */

import { useEffect, useRef, useState, useCallback } from 'react';

// MediaPipe types
interface HandLandmark {
    x: number;
    y: number;
    z: number;
}

interface HandResults {
    multiHandLandmarks?: HandLandmark[][];
    multiHandedness?: Array<{ label: string; score: number }>;
}

interface MediaPipeHands {
    setOptions: (options: object) => void;
    onResults: (callback: (results: HandResults) => void) => void;
    send: (input: { image: HTMLVideoElement }) => Promise<void>;
    close: () => void;
}

interface UseMediaPipeHandsOptions {
    maxNumHands?: number;
    minDetectionConfidence?: number;
    minTrackingConfidence?: number;
    onResults?: (landmarks: number[][] | null, handedness: string | null) => void;
}

interface UseMediaPipeHandsReturn {
    isLoading: boolean;
    isReady: boolean;
    error: string | null;
    landmarks: number[][] | null;
    handedness: string | null;
    processFrame: (video: HTMLVideoElement) => Promise<void>;
    start: (video: HTMLVideoElement) => void;
    stop: () => void;
}

// CDN URLs for MediaPipe
const MEDIAPIPE_HANDS_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';

// Extend Window interface for MediaPipe
declare global {
    interface Window {
        Hands: new (config: { locateFile: (file: string) => string }) => MediaPipeHands;
    }
}

/**
 * Load MediaPipe Hands from CDN
 */
async function loadMediaPipeHands(): Promise<typeof window.Hands> {
    // Check if already loaded
    if (typeof window !== 'undefined' && (window as any).Hands) {
        return (window as any).Hands;
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = MEDIAPIPE_HANDS_URL;
        script.async = true;

        script.onload = () => {
            if ((window as any).Hands) {
                resolve((window as any).Hands);
            } else {
                reject(new Error('MediaPipe Hands not available after script load'));
            }
        };

        script.onerror = () => {
            reject(new Error('Failed to load MediaPipe Hands script'));
        };

        document.head.appendChild(script);
    });
}

/**
 * React hook for MediaPipe Hands detection
 */
export function useMediaPipeHands(options: UseMediaPipeHandsOptions = {}): UseMediaPipeHandsReturn {
    const {
        maxNumHands = 1,
        minDetectionConfidence = 0.7,
        minTrackingConfidence = 0.5,
        onResults
    } = options;

    const [isLoading, setIsLoading] = useState(true);
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [landmarks, setLandmarks] = useState<number[][] | null>(null);
    const [handedness, setHandedness] = useState<string | null>(null);

    const handsRef = useRef<MediaPipeHands | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    // Initialize MediaPipe Hands
    useEffect(() => {
        let mounted = true;

        async function init() {
            try {
                setIsLoading(true);
                setError(null);

                const HandsClass = await loadMediaPipeHands();

                if (!mounted) return;

                const hands = new HandsClass({
                    locateFile: (file: string) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`;
                    }
                });

                hands.setOptions({
                    maxNumHands,
                    modelComplexity: 1,
                    minDetectionConfidence,
                    minTrackingConfidence
                });

                hands.onResults((results: HandResults) => {
                    if (!mounted) return;

                    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
                        // Convert landmarks to array format [[x, y, z], ...]
                        const handLandmarks = results.multiHandLandmarks[0].map(lm => [
                            lm.x,
                            lm.y,
                            lm.z
                        ]);

                        const hand = results.multiHandedness?.[0]?.label || null;

                        setLandmarks(handLandmarks);
                        setHandedness(hand);
                        onResults?.(handLandmarks, hand);
                    } else {
                        setLandmarks(null);
                        setHandedness(null);
                        onResults?.(null, null);
                    }
                });

                handsRef.current = hands;
                setIsReady(true);
                setIsLoading(false);
                console.log('[MediaPipeHands] Initialized successfully');
            } catch (err) {
                if (!mounted) return;
                const message = err instanceof Error ? err.message : 'Failed to initialize MediaPipe';
                console.error('[MediaPipeHands] Init error:', message);
                setError(message);
                setIsLoading(false);
            }
        }

        init();

        return () => {
            mounted = false;
            if (handsRef.current) {
                handsRef.current.close();
                handsRef.current = null;
            }
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [maxNumHands, minDetectionConfidence, minTrackingConfidence]);

    // Process a single video frame
    const processFrame = useCallback(async (video: HTMLVideoElement) => {
        if (!handsRef.current || !isReady) return;

        try {
            await handsRef.current.send({ image: video });
        } catch (err) {
            console.error('[MediaPipeHands] Frame processing error:', err);
        }
    }, [isReady]);

    // Start continuous processing
    const start = useCallback((video: HTMLVideoElement) => {
        if (!handsRef.current || !isReady) {
            console.warn('[MediaPipeHands] Not ready to start');
            return;
        }

        videoRef.current = video;

        const processLoop = async () => {
            if (videoRef.current && handsRef.current) {
                try {
                    await handsRef.current.send({ image: videoRef.current });
                } catch (err) {
                    // Ignore frame errors, continue processing
                }
            }
            animationFrameRef.current = requestAnimationFrame(processLoop);
        };

        processLoop();
        console.log('[MediaPipeHands] Started continuous processing');
    }, [isReady]);

    // Stop continuous processing
    const stop = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        videoRef.current = null;
        setLandmarks(null);
        setHandedness(null);
        console.log('[MediaPipeHands] Stopped processing');
    }, []);

    return {
        isLoading,
        isReady,
        error,
        landmarks,
        handedness,
        processFrame,
        start,
        stop
    };
}

export default useMediaPipeHands;
