'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Upload,
    Camera,
    Video,
    X,
    Volume2,
    VolumeX,
    Hand,
    BookOpen,
    Lightbulb,
    RefreshCw,
    CheckCircle,
    AlertCircle,
    Play,
    Pause,
    Settings
} from 'lucide-react';
import { Card, CardHeader, Button } from '@/components/ui';
import { StatusBadge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useMediaDevices, useSpeechSynthesis } from '@/hooks';
import { useToast } from '@/components/ui/Toast';
import { analyzeSignLanguage } from '@/lib/gemini';
import { analyzeFrameForSign, initializeMediaPipe, isMediaPipeReady } from '@/lib/signDetection';
import { fileToBase64 } from '@/lib/utils';
import type { SignAnalysisResult } from '@/types';

// ============================================
// Sign Language Analysis Page - Real-Time Mode
// ============================================

export default function SignLanguagePage() {
    const toast = useToast();
    const { hasCamera, cameraPermission, requestCameraPermission, getCameraStream, stopStream } = useMediaDevices();
    const { speak, cancel, isSpeaking } = useSpeechSynthesis();

    // State
    const [mode, setMode] = useState<'upload' | 'realtime' | 'practice'>('realtime');
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<SignAnalysisResult | null>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [isRealTimeActive, setIsRealTimeActive] = useState(false);
    const [analysisInterval, setAnalysisInterval] = useState(2); // seconds
    const [detectionHistory, setDetectionHistory] = useState<string[]>([]);
    const [lastDetection, setLastDetection] = useState<string>('');

    // Practice Mode State
    const [targetSign, setTargetSign] = useState<string>('Hello');
    const [practiceScore, setPracticeScore] = useState<number>(0);
    const [practiceAttempts, setPracticeAttempts] = useState<number>(0);
    const [practiceFeedback, setPracticeFeedback] = useState<string>('');

    // Available signs to practice
    const practiceSignsList = [
        'Hello', 'Thank You', 'Please', 'Yes', 'No',
        'I Love You', 'Help', 'Sorry', 'Good', 'Bad'
    ];

    // Refs
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopRealTimeAnalysis();
        };
    }, []);

    // Handle file selection
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'];
        if (!validTypes.includes(file.type)) {
            toast.error('Invalid file type', 'Please upload an image or video file.');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            toast.error('File too large', 'Please upload a file smaller than 10MB.');
            return;
        }

        setUploadedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setResult(null);
    };

    // Handle drag and drop
    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) {
            const event = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
            handleFileSelect(event);
        }
    }, []);

    // Start camera for real-time mode
    const startCamera = async () => {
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
                setIsCameraActive(true);
            }
        } catch (error) {
            toast.error('Error', 'Could not access camera.');
        }
    };

    // Stop camera
    const stopCamera = () => {
        if (streamRef.current) {
            stopStream(streamRef.current);
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
        setIsRealTimeActive(false);

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    // Capture frame from video
    const captureFrame = (): string | null => {
        if (!videoRef.current || !canvasRef.current) return null;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (!ctx) return null;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        return canvas.toDataURL('image/jpeg', 0.95);
    };

    // Analyze single frame using MediaPipe (real detection)
    const analyzeFrame = async () => {
        if (!videoRef.current) return;

        setIsAnalyzing(true);

        try {
            // Use MediaPipe for real hand detection
            const analysisResult = await analyzeFrameForSign(videoRef.current);
            setResult(analysisResult);

            // Update detection history only for valid detections
            if (analysisResult.detectedSign !== lastDetection &&
                analysisResult.detectedSign !== 'No Hand Detected' &&
                analysisResult.detectedSign !== 'Analyzing...' &&
                analysisResult.detectedSign !== 'Initializing...') {
                setLastDetection(analysisResult.detectedSign);
                setDetectionHistory(prev => [...prev.slice(-9), analysisResult.detectedSign]);

                // Speak the detected sign
                if (analysisResult.confidence > 0.7) {
                    speak(analysisResult.detectedSign);
                }
            }
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Start real-time analysis
    const startRealTimeAnalysis = async () => {
        if (!isCameraActive) {
            await startCamera();
        }

        // Wait for camera to be ready
        setTimeout(() => {
            setIsRealTimeActive(true);

            // Analyze immediately
            analyzeFrame();

            // Set up interval for continuous analysis
            intervalRef.current = setInterval(() => {
                analyzeFrame();
            }, analysisInterval * 1000);

            toast.success('Real-time mode active', `Analyzing every ${analysisInterval} seconds.`);
        }, 500);
    };

    // Stop real-time analysis
    const stopRealTimeAnalysis = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setIsRealTimeActive(false);
        stopCamera();
    };

    // Analyze uploaded file
    const analyzeUploadedFile = async () => {
        if (!uploadedFile) {
            toast.error('No file', 'Please upload an image first.');
            return;
        }

        setIsAnalyzing(true);

        try {
            const imageData = await fileToBase64(uploadedFile);
            const analysisResult = await analyzeSignLanguage(imageData);
            setResult(analysisResult);
            toast.success('Analysis complete', `Detected: ${analysisResult.detectedSign}`);
        } catch (error) {
            toast.error('Error', 'Failed to analyze the sign language gesture.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Speak the result
    const speakResult = () => {
        if (!result) return;

        if (isSpeaking) {
            cancel();
        } else {
            speak(`The detected sign is: ${result.detectedSign}. It means: ${result.textTranslation}`);
        }
    };

    // Clear everything
    const clearAll = () => {
        setUploadedFile(null);
        setPreviewUrl(null);
        setResult(null);
        setDetectionHistory([]);
        setLastDetection('');
        stopRealTimeAnalysis();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Sign Language Analysis</h1>
                <p className="text-slate-400">
                    Real-time sign language detection and translation using AI.
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Input Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Mode Selection */}
                    <Card variant="glass" padding="md">
                        <div className="flex gap-2 mb-6">
                            <Button
                                variant={mode === 'realtime' ? 'primary' : 'ghost'}
                                onClick={() => { setMode('realtime'); clearAll(); }}
                                leftIcon={<Video className="w-4 h-4" />}
                            >
                                Real-Time Camera
                            </Button>
                            <Button
                                variant={mode === 'upload' ? 'primary' : 'ghost'}
                                onClick={() => { setMode('upload'); stopRealTimeAnalysis(); }}
                                leftIcon={<Upload className="w-4 h-4" />}
                            >
                                Upload Image
                            </Button>
                        </div>

                        {/* Hidden canvas for capture */}
                        <canvas ref={canvasRef} className="hidden" />

                        {mode === 'realtime' ? (
                            // Real-time camera view
                            <div className="relative">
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
                                                className={`w-full h-full object-cover ${!isCameraActive ? 'opacity-30' : ''}`}
                                            />

                                            {!isCameraActive && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="text-center">
                                                        <Camera className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                                                        <p className="text-slate-400">Click "Start Real-Time" to begin</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Real-time detection overlay */}
                                            {isRealTimeActive && result && (
                                                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-slate-900/90 backdrop-blur-sm">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-xs text-slate-400">Detected Sign</p>
                                                            <p className="text-2xl font-bold text-white">{result.detectedSign}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs text-slate-400">Confidence</p>
                                                            <p className="text-lg font-medium text-emerald-400">
                                                                {Math.round(result.confidence * 100)}%
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Analyzing indicator */}
                                            {isAnalyzing && (
                                                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-violet-500/80 text-white text-sm flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                                    Analyzing...
                                                </div>
                                            )}

                                            {/* Status indicator */}
                                            {isRealTimeActive && (
                                                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-emerald-500/80 text-white text-sm flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                                    Live
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Controls */}
                                <div className="mt-4 flex flex-wrap justify-center gap-3">
                                    {isRealTimeActive ? (
                                        <Button
                                            variant="danger"
                                            size="lg"
                                            onClick={stopRealTimeAnalysis}
                                            leftIcon={<Pause className="w-5 h-5" />}
                                        >
                                            Stop Real-Time
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="primary"
                                            size="lg"
                                            onClick={startRealTimeAnalysis}
                                            disabled={!hasCamera}
                                            leftIcon={<Play className="w-5 h-5" />}
                                        >
                                            Start Real-Time Analysis
                                        </Button>
                                    )}

                                    {isCameraActive && !isRealTimeActive && (
                                        <Button
                                            variant="outline"
                                            onClick={analyzeFrame}
                                            isLoading={isAnalyzing}
                                            leftIcon={<Camera className="w-5 h-5" />}
                                        >
                                            Capture & Analyze
                                        </Button>
                                    )}
                                </div>

                                {/* Interval setting */}
                                <div className="mt-4 flex items-center justify-center gap-4">
                                    <label className="text-sm text-slate-400">Analysis interval:</label>
                                    <select
                                        value={analysisInterval}
                                        onChange={(e) => setAnalysisInterval(Number(e.target.value))}
                                        disabled={isRealTimeActive}
                                        className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-white text-sm"
                                    >
                                        <option value={1}>1 second</option>
                                        <option value={2}>2 seconds</option>
                                        <option value={3}>3 seconds</option>
                                        <option value={5}>5 seconds</option>
                                    </select>
                                </div>
                            </div>
                        ) : (
                            // Upload mode
                            <div
                                className={`relative p-8 rounded-xl border-2 border-dashed transition-colors ${previewUrl
                                    ? 'border-violet-500 bg-violet-500/5'
                                    : 'border-slate-700 hover:border-violet-500/50'
                                    }`}
                                onDrop={handleDrop}
                                onDragOver={(e) => e.preventDefault()}
                            >
                                {previewUrl ? (
                                    <div className="relative">
                                        {uploadedFile?.type.startsWith('video') ? (
                                            <video
                                                src={previewUrl}
                                                controls
                                                className="max-h-64 mx-auto rounded-lg"
                                            />
                                        ) : (
                                            <img
                                                src={previewUrl}
                                                alt="Preview"
                                                className="max-h-64 mx-auto rounded-lg"
                                            />
                                        )}
                                        <button
                                            onClick={clearAll}
                                            className="absolute top-2 right-2 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <div className="inline-flex p-4 rounded-full bg-slate-800 mb-4">
                                            <Upload className="w-8 h-8 text-slate-400" />
                                        </div>
                                        <p className="text-white font-medium mb-2">
                                            Drag and drop your file here
                                        </p>
                                        <p className="text-sm text-slate-400 mb-4">
                                            JPG, PNG, GIF, MP4, WebM - Max 10MB
                                        </p>
                                        <Button
                                            variant="outline"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            Choose File
                                        </Button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*,video/*"
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                    </div>
                                )}

                                {previewUrl && (
                                    <div className="mt-6 flex justify-center">
                                        <Button
                                            variant="primary"
                                            size="lg"
                                            onClick={analyzeUploadedFile}
                                            isLoading={isAnalyzing}
                                            leftIcon={<Hand className="w-5 h-5" />}
                                        >
                                            Analyze Sign
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </Card>

                    {/* Detection History */}
                    {detectionHistory.length > 0 && (
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Detection History"
                                subtitle="Recent signs detected"
                                icon={<Hand className="w-5 h-5" />}
                            />
                            <div className="flex flex-wrap gap-2">
                                {detectionHistory.map((sign, index) => (
                                    <span
                                        key={index}
                                        className={`px-3 py-1 rounded-full text-sm ${index === detectionHistory.length - 1
                                            ? 'bg-violet-500 text-white'
                                            : 'bg-slate-800 text-slate-300'
                                            }`}
                                    >
                                        {sign}
                                    </span>
                                ))}
                            </div>
                            <p className="text-sm text-slate-400 mt-3">
                                Sentence: {detectionHistory.join(' ')}
                            </p>
                        </Card>
                    )}

                    {/* Analysis Result */}
                    {result && (
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Analysis Result"
                                subtitle={`Confidence: ${Math.round(result.confidence * 100)}%`}
                                icon={<CheckCircle className="w-5 h-5 text-emerald-400" />}
                                action={
                                    <Button variant="ghost" size="sm" onClick={speakResult}>
                                        {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                    </Button>
                                }
                            />

                            <div className="space-y-6">
                                {/* Main Result */}
                                <div className="p-6 rounded-xl bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/30">
                                    <p className="text-sm text-slate-400 mb-1">Detected Sign</p>
                                    <p className="text-3xl font-bold text-white mb-3">{result.detectedSign}</p>
                                    <p className="text-slate-300">{result.textTranslation}</p>
                                </div>

                                {/* Confidence Bar */}
                                <div>
                                    <p className="text-sm text-slate-400 mb-2">Confidence Level</p>
                                    <ProgressBar
                                        value={result.confidence * 100}
                                        variant={result.confidence > 0.8 ? 'success' : result.confidence > 0.5 ? 'warning' : 'error'}
                                        showLabel
                                    />
                                </div>

                                {/* Alternative Meanings */}
                                {result.alternativeMeanings.length > 0 && (
                                    <div>
                                        <p className="text-sm text-slate-400 mb-2">Alternative Meanings</p>
                                        <div className="flex flex-wrap gap-2">
                                            {result.alternativeMeanings.map((meaning, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-sm"
                                                >
                                                    {meaning}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Quick Guide */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Real-Time Mode"
                            icon={<Video className="w-5 h-5" />}
                        />
                        <div className="space-y-4 text-sm">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                                    1
                                </div>
                                <p className="text-slate-300">Click "Start Real-Time Analysis"</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                                    2
                                </div>
                                <p className="text-slate-300">Show sign gestures to camera</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                                    3
                                </div>
                                <p className="text-slate-300">Signs are detected and spoken automatically</p>
                            </div>
                        </div>
                    </Card>

                    {/* Sign Language Types */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Supported Languages"
                            icon={<Hand className="w-5 h-5" />}
                        />
                        <div className="space-y-2">
                            {['American Sign Language (ASL)', 'British Sign Language (BSL)', 'Indian Sign Language (ISL)'].map((lang, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/50"
                                >
                                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                                    <span className="text-sm text-slate-300">{lang}</span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Tips */}
                    <Card variant="gradient" padding="md">
                        <h3 className="font-semibold text-white mb-3">💡 Tips for Best Results</h3>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li>• Ensure good lighting</li>
                            <li>• Keep hands clearly visible</li>
                            <li>• Use plain background if possible</li>
                            <li>• Make gestures slowly and clearly</li>
                            <li>• Face the camera directly</li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
}
