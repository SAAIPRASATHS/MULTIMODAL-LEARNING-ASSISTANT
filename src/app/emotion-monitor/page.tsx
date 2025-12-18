'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Camera,
    CameraOff,
    AlertCircle,
    CheckCircle,
    HelpCircle,
    Frown,
    Meh,
    Smile,
    Brain,
    Lightbulb,
    PlayCircle,
    PauseCircle,
    Settings,
    RefreshCw,
    TrendingUp
} from 'lucide-react';
import { Card, CardHeader, Button } from '@/components/ui';
import { StatusBadge } from '@/components/ui/Badge';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { useMediaDevices } from '@/hooks';
import { useToast } from '@/components/ui/Toast';
import { analyzeEmotion, generateExplanation } from '@/lib/gemini';
import { EMOTION_COLORS, fileToBase64 } from '@/lib/utils';
import type { EmotionAnalysisResult, EmotionType } from '@/types';

// ============================================
// Emotion Icons Mapping
// ============================================

const emotionIcons: Record<EmotionType, React.ReactNode> = {
    happy: <Smile className="w-6 h-6" />,
    confused: <HelpCircle className="w-6 h-6" />,
    focused: <CheckCircle className="w-6 h-6" />,
    bored: <Meh className="w-6 h-6" />,
    frustrated: <Frown className="w-6 h-6" />,
    neutral: <Meh className="w-6 h-6" />,
    engaged: <Smile className="w-6 h-6" />,
    disengaged: <Meh className="w-6 h-6" />,
};

// ============================================
// Emotion Monitor Page
// ============================================

export default function EmotionMonitorPage() {
    const toast = useToast();
    const { hasCamera, cameraPermission, requestCameraPermission, getCameraStream, stopStream } = useMediaDevices();

    // State
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [currentEmotion, setCurrentEmotion] = useState<EmotionAnalysisResult | null>(null);
    const [emotionHistory, setEmotionHistory] = useState<EmotionAnalysisResult[]>([]);
    const [engagementLevel, setEngagementLevel] = useState(75);
    const [showExplanation, setShowExplanation] = useState(false);
    const [explanation, setExplanation] = useState<string>('');
    const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
    const [analysisInterval, setAnalysisInterval] = useState(3); // seconds - faster for better monitoring

    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopMonitoring();
        };
    }, []);

    // Start monitoring
    const startMonitoring = async () => {
        if (cameraPermission !== 'granted') {
            const granted = await requestCameraPermission();
            if (!granted) {
                toast.error('Permission denied', 'Please allow camera access.');
                return;
            }
        }

        try {
            const stream = await getCameraStream();
            if (stream && videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setIsMonitoring(true);

                console.log('[Emotion Monitor] Starting monitoring...');

                // Wait for video to be ready then do first analysis
                videoRef.current.onloadedmetadata = () => {
                    console.log('[Emotion Monitor] Video ready, performing initial analysis...');
                    // Small delay to ensure video frame is available
                    setTimeout(() => {
                        captureAndAnalyze();
                    }, 500);
                };

                // Start periodic analysis
                intervalRef.current = setInterval(() => {
                    captureAndAnalyze();
                }, analysisInterval * 1000);

                toast.success('Monitoring started', 'Your facial expressions are being analyzed.');
            }
        } catch (error) {
            console.error('[Emotion Monitor] Camera error:', error);
            toast.error('Error', 'Could not access camera.');
        }
    };

    // Stop monitoring
    const stopMonitoring = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        if (streamRef.current) {
            stopStream(streamRef.current);
            streamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setIsMonitoring(false);
    };

    // Capture frame and analyze
    const captureAndAnalyze = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current) {
            console.log('[Emotion Monitor] Video or canvas not ready');
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            console.log('[Emotion Monitor] Canvas context not available');
            return;
        }

        // Ensure video has loaded and has dimensions
        if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.log('[Emotion Monitor] Waiting for video to load...');
            return;
        }

        // Set canvas size to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw current frame
        ctx.drawImage(video, 0, 0);

        // Get image data
        const imageData = canvas.toDataURL('image/jpeg', 0.8);

        console.log('[Emotion Monitor] Capturing frame for analysis...');

        try {
            const result = await analyzeEmotion(imageData);
            console.log(`[Emotion Monitor] Analysis complete: ${result.primaryEmotion} (${Math.round(result.confidence * 100)}% confidence)`);

            setCurrentEmotion(result);
            setEmotionHistory((prev) => [...prev.slice(-19), result]);
            setEngagementLevel(result.engagementLevel);

            // Check for states that need intervention
            if (result.primaryEmotion === 'confused' && result.confidence > 0.6) {
                console.log('[Emotion Monitor] Confusion detected! Triggering help.');
                triggerExplanation();
            } else if (result.primaryEmotion === 'frustrated' && result.confidence > 0.6) {
                console.log('[Emotion Monitor] Frustration detected! Suggesting a break.');
                toast.warning('Take a break?', 'You seem frustrated. Consider taking a short break.');
            } else if (result.primaryEmotion === 'bored' && result.confidence > 0.7) {
                console.log('[Emotion Monitor] Boredom detected! Suggesting more challenge.');
                toast.info('Need a challenge?', 'Try advancing to more challenging content.');
            } else if (result.primaryEmotion === 'disengaged' && result.confidence > 0.6) {
                console.log('[Emotion Monitor] Disengagement detected.');
                toast.warning('Stay focused!', 'Try taking a short break or switching topics.');
            }
        } catch (error) {
            console.error('[Emotion Monitor] Error analyzing emotion:', error);
        }
    }, [toast]);

    // Trigger explanation mode
    const triggerExplanation = async () => {
        if (isLoadingExplanation || showExplanation) return;

        setShowExplanation(true);
        setIsLoadingExplanation(true);

        try {
            const explanationResult = await generateExplanation({
                concept: 'Current learning topic',
                context: 'The student appears confused based on facial expression analysis.',
                previousAttempts: 1,
                userLevel: 'beginner',
                preferredFormat: ['text', 'visual'],
                language: 'en'
            });

            setExplanation(explanationResult.simplifiedText);
            toast.info('Help Mode Activated', 'Here\'s a simpler explanation for you.');
        } catch (error) {
            setExplanation('Let me explain this in a simpler way. Think of it step by step, and don\'t worry if it takes time to understand. Learning is a journey!');
        } finally {
            setIsLoadingExplanation(false);
        }
    };

    // Get emotion display info
    const getEmotionInfo = (emotion: EmotionType) => ({
        icon: emotionIcons[emotion],
        color: EMOTION_COLORS[emotion],
        label: emotion.charAt(0).toUpperCase() + emotion.slice(1)
    });

    // Calculate average engagement
    const averageEngagement = emotionHistory.length > 0
        ? Math.round(emotionHistory.reduce((sum, e) => sum + e.engagementLevel, 0) / emotionHistory.length)
        : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Emotion Monitor</h1>
                <p className="text-slate-400">
                    Real-time facial expression analysis to detect confusion and provide adaptive help.
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Camera & Monitor Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Camera View */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Live Monitor"
                            subtitle={isMonitoring ? `Analyzing every ${analysisInterval}s` : 'Camera feed'}
                            icon={<Camera className="w-5 h-5" />}
                            action={
                                <div className="flex items-center gap-2">
                                    <StatusBadge
                                        variant={isMonitoring ? 'success' : 'default'}
                                        dot
                                    >
                                        {isMonitoring ? 'Active' : 'Inactive'}
                                    </StatusBadge>
                                </div>
                            }
                        />

                        <div className="relative">
                            {/* Hidden canvas for capture */}
                            <canvas ref={canvasRef} className="hidden" />

                            {/* Video feed */}
                            <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden">
                                {!hasCamera ? (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-center">
                                            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                                            <p className="text-red-400">No camera detected</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className={`w-full h-full object-cover ${!isMonitoring ? 'opacity-30' : ''}`}
                                        />

                                        {!isMonitoring && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="text-center">
                                                    <CameraOff className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                                                    <p className="text-slate-400">Camera is off</p>
                                                    <p className="text-sm text-slate-500 mt-1">Click start to begin monitoring</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Current emotion overlay */}
                                        {isMonitoring && currentEmotion && (
                                            <div className="absolute top-4 left-4 p-3 rounded-xl bg-slate-900/80 backdrop-blur-sm">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="p-2 rounded-lg"
                                                        style={{ backgroundColor: `${EMOTION_COLORS[currentEmotion.primaryEmotion]}20` }}
                                                    >
                                                        <span style={{ color: EMOTION_COLORS[currentEmotion.primaryEmotion] }}>
                                                            {emotionIcons[currentEmotion.primaryEmotion]}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium">
                                                            {currentEmotion.primaryEmotion.charAt(0).toUpperCase() + currentEmotion.primaryEmotion.slice(1)}
                                                        </p>
                                                        <p className="text-xs text-slate-400">
                                                            {Math.round(currentEmotion.confidence * 100)}% confidence
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Engagement meter overlay */}
                                        {isMonitoring && (
                                            <div className="absolute top-4 right-4 p-3 rounded-xl bg-slate-900/80 backdrop-blur-sm">
                                                <p className="text-xs text-slate-400 mb-1">Engagement</p>
                                                <div className="w-24">
                                                    <ProgressBar
                                                        value={engagementLevel}
                                                        variant={engagementLevel > 70 ? 'success' : engagementLevel > 40 ? 'warning' : 'error'}
                                                        size="sm"
                                                    />
                                                </div>
                                                <p className="text-xs text-white mt-1 text-center">{engagementLevel}%</p>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Controls */}
                            <div className="mt-4 flex justify-center gap-3">
                                {isMonitoring ? (
                                    <>
                                        <Button
                                            variant="danger"
                                            size="lg"
                                            onClick={stopMonitoring}
                                            leftIcon={<PauseCircle className="w-5 h-5" />}
                                        >
                                            Stop Monitoring
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            onClick={captureAndAnalyze}
                                            leftIcon={<RefreshCw className="w-5 h-5" />}
                                        >
                                            Analyze Now
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        onClick={startMonitoring}
                                        disabled={!hasCamera}
                                        leftIcon={<PlayCircle className="w-5 h-5" />}
                                    >
                                        Start Monitoring
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card>

                    {/* Explanation Panel */}
                    {showExplanation && (
                        <Card variant="glass" padding="md" className="border-amber-500/30">
                            <CardHeader
                                title="Adaptive Help"
                                subtitle="Triggered by detected confusion"
                                icon={<Lightbulb className="w-5 h-5 text-amber-400" />}
                                action={
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowExplanation(false)}
                                    >
                                        Dismiss
                                    </Button>
                                }
                            />

                            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                                {isLoadingExplanation ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                                        <p className="text-slate-300">Generating simpler explanation...</p>
                                    </div>
                                ) : (
                                    <p className="text-white leading-relaxed">{explanation}</p>
                                )}
                            </div>

                            <div className="mt-4 flex gap-2">
                                <Button variant="outline" size="sm">
                                    Still confused? Try visual explanation
                                </Button>
                                <Button variant="ghost" size="sm">
                                    I understand now
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Emotion History */}
                    {emotionHistory.length > 0 && (
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Session History"
                                subtitle={`${emotionHistory.length} readings`}
                                icon={<TrendingUp className="w-5 h-5" />}
                            />

                            <div className="flex items-end gap-1 h-24">
                                {emotionHistory.map((emotion, index) => (
                                    <div
                                        key={index}
                                        className="flex-1 rounded-t transition-all duration-300"
                                        style={{
                                            height: `${emotion.engagementLevel}%`,
                                            backgroundColor: EMOTION_COLORS[emotion.primaryEmotion],
                                            opacity: 0.6 + (index / emotionHistory.length) * 0.4
                                        }}
                                        title={`${emotion.primaryEmotion}: ${emotion.engagementLevel}%`}
                                    />
                                ))}
                            </div>
                            <div className="flex justify-between mt-2 text-xs text-slate-500">
                                <span>Session Start</span>
                                <span>Now</span>
                            </div>
                        </Card>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Current Status */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Current Status"
                            icon={<Brain className="w-5 h-5" />}
                        />

                        <div className="flex items-center justify-center py-4">
                            <CircularProgress
                                value={engagementLevel}
                                size="xl"
                                variant={engagementLevel > 70 ? 'success' : engagementLevel > 40 ? 'warning' : 'error'}
                                label="Engaged"
                            />
                        </div>

                        {currentEmotion && (
                            <div className="mt-4 space-y-3">
                                <p className="text-sm text-slate-400 text-center">Detected Emotions</p>
                                {currentEmotion.allEmotions.slice(0, 3).map((e, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <span
                                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                                            style={{ backgroundColor: `${EMOTION_COLORS[e.emotion]}20`, color: EMOTION_COLORS[e.emotion] }}
                                        >
                                            {emotionIcons[e.emotion]}
                                        </span>
                                        <div className="flex-1">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-300 capitalize">{e.emotion}</span>
                                                <span className="text-slate-500">{Math.round(e.score * 100)}%</span>
                                            </div>
                                            <ProgressBar value={e.score * 100} size="sm" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Session Stats */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Session Stats"
                            icon={<TrendingUp className="w-5 h-5" />}
                        />

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Average Engagement</span>
                                <span className="text-white font-medium">{averageEngagement}%</span>
                            </div>
                            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Readings Taken</span>
                                <span className="text-white font-medium">{emotionHistory.length}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Help Triggered</span>
                                <span className="text-white font-medium">{showExplanation ? 'Yes' : 'No'}</span>
                            </div>
                        </div>
                    </Card>

                    {/* Settings */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Settings"
                            icon={<Settings className="w-5 h-5" />}
                        />

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-slate-400 mb-2 block">
                                    Analysis Interval: {analysisInterval}s
                                </label>
                                <input
                                    type="range"
                                    min="2"
                                    max="10"
                                    value={analysisInterval}
                                    onChange={(e) => setAnalysisInterval(Number(e.target.value))}
                                    className="w-full"
                                    disabled={isMonitoring}
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Info Card */}
                    <Card variant="gradient" padding="md">
                        <h3 className="font-semibold text-white mb-2">How It Works</h3>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            The emotion monitor uses AI to analyze your facial expressions in real-time.
                            When confusion is detected, it automatically triggers simpler explanations
                            to help you understand better.
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
