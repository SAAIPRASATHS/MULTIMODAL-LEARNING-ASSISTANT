'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    Hand,
    Target,
    Trophy,
    Clock,
    Lock,
    CheckCircle,
    Play,
    Pause,
    Award,
    Zap,
    Camera,
    CameraOff,
    Mic,
    MicOff,
    Lightbulb,
    AlertCircle,
    HelpCircle,
    RefreshCw,
    X,
    Sparkles,
    Volume2
} from 'lucide-react';
import { Card, CardHeader, Button, Badge, Input } from '@/components/ui';
import { StatusBadge } from '@/components/ui/Badge';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { useMediaDevices, useSpeechSynthesis } from '@/hooks';
import { analyzeEmotion, generateExplanation } from '@/lib/gemini';
import { EMOTION_COLORS } from '@/lib/utils';
import type { EmotionAnalysisResult, EmotionType } from '@/types';

// ============================================
// Tutorials Page with Emotion Monitor & Voice Input
// ============================================

// Lesson data
const baseLessons = [
    {
        id: 'alphabet-basics',
        title: 'Alphabet Basics',
        description: 'Learn the sign language alphabet A-Z',
        category: 'alphabet',
        difficulty: 'beginner',
        duration: 15,
        points: 50,
        icon: '🔤',
        unlocked: true,
        completed: true,
        content: 'The sign language alphabet is the foundation of all sign language communication. Each letter has a unique hand shape...'
    },
    {
        id: 'numbers-1-10',
        title: 'Numbers 1-10',
        description: 'Master signing numbers from 1 to 10',
        category: 'numbers',
        difficulty: 'beginner',
        duration: 10,
        points: 40,
        icon: '🔢',
        unlocked: true,
        completed: false,
        content: 'Numbers in sign language are essential for everyday communication. Learn how to sign 1 through 10...'
    },
    {
        id: 'common-greetings',
        title: 'Common Greetings',
        description: 'Hello, goodbye, thank you, and more',
        category: 'greetings',
        difficulty: 'beginner',
        duration: 20,
        points: 60,
        icon: '👋',
        unlocked: true,
        completed: false,
        content: 'Greetings are the first step in any conversation. Learn essential greetings like Hello, Goodbye, Thank You...'
    },
];

// Emotion icons
const emotionIcons: Record<EmotionType, React.ReactNode> = {
    happy: <span>😊</span>,
    confused: <HelpCircle className="w-5 h-5" />,
    focused: <CheckCircle className="w-5 h-5" />,
    bored: <span>😐</span>,
    frustrated: <span>😤</span>,
    neutral: <span>😐</span>,
    engaged: <span>🎯</span>,
    disengaged: <span>💤</span>,
};

export default function TutorialsPage() {
    const { user, addPoints } = useAuth();
    const toast = useToast();
    const { hasCamera, cameraPermission, requestCameraPermission, getCameraStream, stopStream } = useMediaDevices();
    const { speak, cancel, isSpeaking } = useSpeechSynthesis();

    // Lesson state
    const [lessons, setLessons] = useState(baseLessons);
    const [selectedLesson, setSelectedLesson] = useState<typeof baseLessons[0] | null>(null);
    const [isLessonActive, setIsLessonActive] = useState(false);
    const [lessonProgress, setLessonProgress] = useState(0);

    // Emotion monitoring state
    const [isEmotionMonitoring, setIsEmotionMonitoring] = useState(false);
    const [currentEmotion, setCurrentEmotion] = useState<EmotionAnalysisResult | null>(null);
    const [showHelpPanel, setShowHelpPanel] = useState(false);
    const [helpExplanation, setHelpExplanation] = useState('');
    const [isLoadingHelp, setIsLoadingHelp] = useState(false);
    const [confusionCount, setConfusionCount] = useState(0);

    // Voice-to-tutorial state
    const [isListening, setIsListening] = useState(false);
    const [voiceInput, setVoiceInput] = useState('');
    const [generatedTopic, setGeneratedTopic] = useState('');
    const [isGeneratingTutorial, setIsGeneratingTutorial] = useState(false);

    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const emotionIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const recognitionRef = useRef<any>(null);
    const lessonIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopEmotionMonitoring();
            stopVoiceListening();
            if (lessonIntervalRef.current) clearInterval(lessonIntervalRef.current);
        };
    }, []);

    // ============================================
    // Emotion Monitoring Functions
    // ============================================

    const startEmotionMonitoring = async () => {
        if (cameraPermission !== 'granted') {
            const granted = await requestCameraPermission();
            if (!granted) {
                toast.error('Camera access required', 'Allow camera to monitor your learning experience.');
                return;
            }
        }

        try {
            const stream = await getCameraStream();
            if (stream && videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setIsEmotionMonitoring(true);

                // Start periodic emotion analysis
                emotionIntervalRef.current = setInterval(async () => {
                    await captureAndAnalyzeEmotion();
                }, 3000);

                toast.success('Emotion monitoring active', 'I\'ll help if you look confused!');
            }
        } catch (error) {
            toast.error('Error', 'Could not access camera.');
        }
    };

    const stopEmotionMonitoring = () => {
        if (emotionIntervalRef.current) {
            clearInterval(emotionIntervalRef.current);
            emotionIntervalRef.current = null;
        }
        if (streamRef.current) {
            stopStream(streamRef.current);
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsEmotionMonitoring(false);
        setCurrentEmotion(null);
    };

    const captureAndAnalyzeEmotion = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        const imageData = canvas.toDataURL('image/jpeg', 0.8);

        try {
            const result = await analyzeEmotion(imageData);
            setCurrentEmotion(result);

            // Check for confusion
            if (result.primaryEmotion === 'confused' && result.confidence > 0.6) {
                setConfusionCount(prev => prev + 1);

                // Trigger help after detecting confusion multiple times
                if (confusionCount >= 2) {
                    triggerAdaptiveHelp();
                    setConfusionCount(0);
                }
            } else {
                setConfusionCount(0);
            }
        } catch (error) {
            console.error('Emotion analysis error:', error);
        }
    };

    const triggerAdaptiveHelp = async () => {
        if (isLoadingHelp || showHelpPanel) return;

        setShowHelpPanel(true);
        setIsLoadingHelp(true);

        try {
            const explanation = await generateExplanation({
                concept: selectedLesson?.title || 'Current topic',
                context: selectedLesson?.content || 'Learning sign language concepts',
                previousAttempts: 1,
                userLevel: 'beginner',
                preferredFormat: ['text', 'visual'],
                language: 'en'
            });

            setHelpExplanation(explanation.simplifiedText);
            speak('Let me explain this in a simpler way.');
            toast.info('Help Mode', 'I noticed you might be confused. Here\'s a simpler explanation!');
        } catch (error) {
            setHelpExplanation('Don\'t worry! Let me explain this differently. Take your time and try to understand each step slowly. You can always ask for help!');
        } finally {
            setIsLoadingHelp(false);
        }
    };

    // ============================================
    // Voice-to-Tutorial Functions
    // ============================================

    const startVoiceListening = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error('Not supported', 'Speech recognition not available in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            setVoiceInput(transcript);
        };

        recognition.onerror = (event: any) => {
            console.error('Speech error:', event.error);
            if (event.error === 'not-allowed') {
                toast.error('Microphone blocked', 'Please allow microphone access.');
            }
        };

        recognition.start();
        setIsListening(true);
        toast.info('Listening', 'Tell me what you want to learn about...');
    }, []);

    const stopVoiceListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }
        setIsListening(false);
    };

    const generateTutorialFromVoice = async () => {
        const topicToGenerate = voiceInput.trim();

        if (!topicToGenerate) {
            toast.warning('No input', 'Please speak or type a topic first.');
            return;
        }

        console.log('Starting tutorial generation for:', topicToGenerate);
        setIsGeneratingTutorial(true);
        setGeneratedTopic(topicToGenerate);
        stopVoiceListening();

        try {
            // Call server-side API for Gemini generation
            toast.info('Generating...', `Creating tutorial about "${topicToGenerate}"`);

            const response = await fetch('/api/tutorial', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic: topicToGenerate })
            });

            if (!response.ok) {
                throw new Error('Failed to generate tutorial');
            }

            const tutorialData = await response.json();
            console.log('Tutorial API response:', tutorialData);

            // Create a new dynamic lesson with Gemini-generated content
            const dynamicLesson = {
                id: `voice-${Date.now()}`,
                title: tutorialData.title || topicToGenerate,
                description: tutorialData.description || `Tutorial about ${topicToGenerate}`,
                category: 'generated',
                difficulty: 'beginner',
                duration: 10,
                points: 30,
                icon: '🎙️',
                unlocked: true,
                completed: false,
                content: tutorialData.content + (tutorialData.steps && tutorialData.steps.length > 0
                    ? '\n\n' + tutorialData.steps.join('\n')
                    : '')
            };

            console.log('Created lesson:', dynamicLesson);

            // Add to lessons
            setLessons(prev => [dynamicLesson, ...prev]);

            // Auto-start the lesson
            startLesson(dynamicLesson);

            toast.success('Tutorial generated!', `Created lesson: "${dynamicLesson.title}"`);

            // Clear voice input
            setVoiceInput('');
        } catch (error) {
            console.error('Tutorial generation error:', error);
            toast.error('Error', 'Failed to generate tutorial. Please try again.');
        } finally {
            setIsGeneratingTutorial(false);
        }
    };

    // ============================================
    // Lesson Functions
    // ============================================

    const startLesson = (lesson: typeof baseLessons[0]) => {
        setSelectedLesson(lesson);
        setIsLessonActive(true);
        setLessonProgress(0);

        // Start emotion monitoring automatically
        if (hasCamera && !isEmotionMonitoring) {
            startEmotionMonitoring();
        }

        // Simulate lesson progress
        lessonIntervalRef.current = setInterval(() => {
            setLessonProgress(prev => {
                if (prev >= 100) {
                    completeLesson(lesson);
                    return 100;
                }
                return prev + 2;
            });
        }, 1000);

        // Read lesson content aloud
        speak(`Starting lesson: ${lesson.title}. ${lesson.content}`);
    };

    const completeLesson = (lesson: typeof baseLessons[0]) => {
        if (lessonIntervalRef.current) {
            clearInterval(lessonIntervalRef.current);
        }

        addPoints(lesson.points);
        toast.success('Lesson Complete!', `You earned ${lesson.points} points!`);

        // Mark as completed
        setLessons(prev => prev.map(l =>
            l.id === lesson.id ? { ...l, completed: true } : l
        ));

        setIsLessonActive(false);
    };

    const exitLesson = () => {
        if (lessonIntervalRef.current) {
            clearInterval(lessonIntervalRef.current);
        }
        cancel(); // Stop any speech
        setIsLessonActive(false);
        setSelectedLesson(null);
        setLessonProgress(0);
        setShowHelpPanel(false);
    };

    // Progress stats
    const completedLessons = lessons.filter(l => l.completed).length;
    const totalLessons = lessons.length;
    const progressPercent = Math.round((completedLessons / totalLessons) * 100);

    return (
        <div className="space-y-6">
            {/* Hidden elements */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white mb-2">Interactive Tutorials</h1>
                    <p className="text-slate-400">
                        Learn sign language with AI-powered emotion monitoring and voice-generated lessons.
                    </p>
                </div>

                {/* Progress indicator */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <CircularProgress value={progressPercent} size="md" label="Done" />
                    <div>
                        <p className="text-white font-medium">{completedLessons}/{totalLessons} Lessons</p>
                        <p className="text-sm text-slate-400">Keep going!</p>
                    </div>
                </div>
            </div>

            {/* Voice-to-Tutorial Section */}
            <Card variant="glass" padding="md">
                <CardHeader
                    title="Generate Tutorial from Voice"
                    subtitle="Tell me what you want to learn"
                    icon={<Sparkles className="w-5 h-5 text-amber-400" />}
                />

                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex-1 relative">
                        <Input
                            placeholder="Say something like 'teach me about colors' or type here..."
                            value={voiceInput}
                            onChange={(e) => setVoiceInput(e.target.value)}
                            className="pr-12"
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant={isListening ? 'danger' : 'outline'}
                            onClick={isListening ? stopVoiceListening : startVoiceListening}
                            leftIcon={isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        >
                            {isListening ? 'Stop' : 'Speak'}
                        </Button>

                        <Button
                            variant="primary"
                            onClick={generateTutorialFromVoice}
                            isLoading={isGeneratingTutorial}
                            disabled={!voiceInput.trim()}
                            leftIcon={<Sparkles className="w-4 h-4" />}
                        >
                            Generate Tutorial
                        </Button>
                    </div>
                </div>

                {isListening && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-violet-400">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        Listening... speak your topic
                    </div>
                )}
            </Card>

            {/* Active Lesson View */}
            {isLessonActive && selectedLesson && (
                <Card variant="glass" padding="lg" className="relative">
                    {/* Emotion Monitor Camera */}
                    <div className="absolute top-4 right-4 z-10">
                        {isEmotionMonitoring ? (
                            <div className="relative">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-32 h-24 rounded-lg object-cover border-2 border-violet-500/50"
                                />
                                {currentEmotion && (
                                    <div
                                        className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center"
                                        style={{ backgroundColor: EMOTION_COLORS[currentEmotion.primaryEmotion] }}
                                        title={`Detected: ${currentEmotion.primaryEmotion}`}
                                    >
                                        {emotionIcons[currentEmotion.primaryEmotion]}
                                    </div>
                                )}
                                <button
                                    onClick={stopEmotionMonitoring}
                                    className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ) : (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={startEmotionMonitoring}
                                leftIcon={<Camera className="w-4 h-4" />}
                            >
                                Enable Emotion Monitor
                            </Button>
                        )}
                    </div>

                    {/* Lesson Content */}
                    <div className="pr-40">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-3xl">{selectedLesson.icon}</span>
                            <div>
                                <h2 className="text-xl font-bold text-white">{selectedLesson.title}</h2>
                                <p className="text-slate-400">{selectedLesson.description}</p>
                            </div>
                        </div>

                        <ProgressBar
                            value={lessonProgress}
                            variant="gradient"
                            showLabel
                            animated
                            className="mb-4"
                        />

                        <div className="p-6 rounded-xl bg-slate-800/50 border border-slate-700/50 mb-4">
                            <p className="text-white leading-relaxed text-lg">
                                {selectedLesson.content}
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <Button variant="ghost" onClick={exitLesson}>
                                Exit Lesson
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => speak(selectedLesson.content)}
                                leftIcon={<Volume2 className="w-4 h-4" />}
                            >
                                Read Aloud
                            </Button>
                        </div>
                    </div>

                    {/* Adaptive Help Panel */}
                    {showHelpPanel && (
                        <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Lightbulb className="w-5 h-5 text-amber-400" />
                                    <span className="font-medium text-amber-400">Need Help?</span>
                                </div>
                                <button
                                    onClick={() => setShowHelpPanel(false)}
                                    className="text-slate-400 hover:text-white"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {isLoadingHelp ? (
                                <div className="flex items-center gap-2 text-slate-300">
                                    <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                                    Generating simpler explanation...
                                </div>
                            ) : (
                                <p className="text-white leading-relaxed">{helpExplanation}</p>
                            )}

                            <div className="mt-4 flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => triggerAdaptiveHelp()}>
                                    Still confused? Try again
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => setShowHelpPanel(false)}>
                                    I understand now
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            )}

            {/* Lessons Grid */}
            {!isLessonActive && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Lessons"
                                subtitle={`${lessons.length} lessons available`}
                                icon={<BookOpen className="w-5 h-5" />}
                            />

                            <div className="grid md:grid-cols-2 gap-4">
                                {lessons.map((lesson) => (
                                    <div
                                        key={lesson.id}
                                        onClick={() => startLesson(lesson)}
                                        className={`relative p-4 rounded-xl border transition-all cursor-pointer ${lesson.unlocked
                                            ? 'bg-slate-800/50 border-slate-700/50 hover:border-violet-500/50'
                                            : 'bg-slate-800/30 border-slate-700/30 opacity-60'
                                            } ${lesson.category === 'generated' ? 'border-amber-500/30' : ''}`}
                                    >
                                        {/* Generated badge */}
                                        {lesson.category === 'generated' && (
                                            <div className="absolute top-2 right-2">
                                                <StatusBadge variant="warning" size="sm">Voice Generated</StatusBadge>
                                            </div>
                                        )}

                                        {/* Completed badge */}
                                        {lesson.completed && lesson.category !== 'generated' && (
                                            <div className="absolute top-3 right-3">
                                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                                            </div>
                                        )}

                                        <div className="flex items-start gap-3">
                                            <div className="text-3xl">{lesson.icon}</div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-white mb-1 truncate">
                                                    {lesson.title}
                                                </h3>
                                                <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                                                    {lesson.description}
                                                </p>

                                                <div className="flex items-center gap-3 text-xs">
                                                    <span className="flex items-center gap-1 text-slate-500">
                                                        <Clock className="w-3 h-3" />
                                                        {lesson.duration}min
                                                    </span>
                                                    <span className="flex items-center gap-1 text-amber-400">
                                                        <Zap className="w-3 h-3" />
                                                        {lesson.points}pts
                                                    </span>
                                                    <StatusBadge
                                                        variant={lesson.difficulty === 'beginner' ? 'success' : 'warning'}
                                                        size="sm"
                                                    >
                                                        {lesson.difficulty}
                                                    </StatusBadge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Emotion Monitor Status */}
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Emotion Monitor"
                                icon={<Camera className="w-5 h-5" />}
                            />

                            <div className="text-center py-4">
                                {isEmotionMonitoring ? (
                                    <>
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-32 rounded-lg object-cover mb-3"
                                        />
                                        {currentEmotion && (
                                            <div className="flex items-center justify-center gap-2">
                                                <span
                                                    className="w-8 h-8 rounded-full flex items-center justify-center"
                                                    style={{ backgroundColor: EMOTION_COLORS[currentEmotion.primaryEmotion] }}
                                                >
                                                    {emotionIcons[currentEmotion.primaryEmotion]}
                                                </span>
                                                <span className="text-white capitalize">{currentEmotion.primaryEmotion}</span>
                                            </div>
                                        )}
                                        <Button variant="ghost" size="sm" onClick={stopEmotionMonitoring} className="mt-3">
                                            Stop Monitoring
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <CameraOff className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                                        <p className="text-slate-400 text-sm mb-3">
                                            Enable to get help when you look confused
                                        </p>
                                        <Button variant="outline" size="sm" onClick={startEmotionMonitoring}>
                                            Enable Monitor
                                        </Button>
                                    </>
                                )}
                            </div>
                        </Card>

                        {/* Streak */}
                        <Card variant="glass" padding="md">
                            <CardHeader
                                title="Your Streak"
                                icon={<Trophy className="w-5 h-5" />}
                            />

                            <div className="text-center py-4">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 mb-3">
                                    <span className="text-2xl font-bold text-white">
                                        {user?.learningProgress.streakDays || 0}
                                    </span>
                                </div>
                                <p className="text-white font-medium">Day Streak</p>
                            </div>
                        </Card>

                        {/* How it works */}
                        <Card variant="gradient" padding="md">
                            <h3 className="font-semibold text-white mb-3">💡 How It Works</h3>
                            <ul className="space-y-2 text-sm text-slate-300">
                                <li>• <strong>Speak a topic</strong> to generate custom tutorials</li>
                                <li>• <strong>Enable emotion monitor</strong> during lessons</li>
                                <li>• <strong>Get automatic help</strong> when you look confused</li>
                                <li>• Earn points as you complete lessons</li>
                            </ul>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
