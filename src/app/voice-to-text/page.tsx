'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Mic,
    MicOff,
    Square,
    Volume2,
    VolumeX,
    Languages,
    Lightbulb,
    Copy,
    Check,
    RefreshCw,
    Info,
    AlertCircle
} from 'lucide-react';
import { Card, CardHeader, Button, Select } from '@/components/ui';
import { StatusBadge } from '@/components/ui/Badge';
import { useSpeechSynthesis } from '@/hooks';
import { useToast } from '@/components/ui/Toast';
import { extractKeywords } from '@/lib/gemini';
import { SUPPORTED_LANGUAGES } from '@/lib/utils';
import type { Keyword } from '@/types';

// ============================================
// Voice to Text Page - Real-Time Speech Recognition
// ============================================

// Extend Window interface for SpeechRecognition
interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message: string;
}

export default function VoiceToTextPage() {
    const toast = useToast();
    const { speak, cancel, isSpeaking } = useSpeechSynthesis();

    // State
    const [isListening, setIsListening] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [keywords, setKeywords] = useState<Keyword[]>([]);
    const [selectedLanguage, setSelectedLanguage] = useState('en-US');
    const [isProcessingKeywords, setIsProcessingKeywords] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    const [audioLevel, setAudioLevel] = useState(0);

    // Refs
    const recognitionRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationRef = useRef<number | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Check browser support
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setIsSupported(false);
            toast.error('Not Supported', 'Speech recognition is not supported in this browser. Please use Chrome or Edge.');
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopListening();
        };
    }, []);

    // Setup audio visualization
    const setupAudioVisualization = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            audioContextRef.current = new AudioContext();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 256;
            source.connect(analyserRef.current);

            const updateLevel = () => {
                if (analyserRef.current && isListening) {
                    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                    analyserRef.current.getByteFrequencyData(dataArray);
                    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
                    setAudioLevel(average / 255);
                    animationRef.current = requestAnimationFrame(updateLevel);
                }
            };
            updateLevel();
        } catch (error) {
            console.error('Error setting up audio visualization:', error);
        }
    };

    // Start real-time speech recognition
    const startListening = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error('Not Supported', 'Speech recognition is not available.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        // Configure recognition
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = selectedLanguage;

        // Handle results
        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript + ' ';
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            if (finalTranscript) {
                setTranscription((prev) => prev + finalTranscript);
                setInterimTranscript('');
            } else {
                setInterimTranscript(interimTranscript);
            }
        };

        // Handle errors
        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                toast.error('Microphone Access Denied', 'Please allow microphone access in your browser settings.');
            } else if (event.error !== 'aborted') {
                toast.error('Error', `Speech recognition error: ${event.error}`);
            }
            setIsListening(false);
        };

        // Handle end
        recognition.onend = () => {
            // Restart if still supposed to be listening
            if (isListening && recognitionRef.current) {
                try {
                    recognition.start();
                } catch (e) {
                    // Already started
                }
            }
        };

        // Start recognition
        try {
            recognition.start();
            setIsListening(true);
            setupAudioVisualization();
            toast.success('Listening', 'Speak now - your voice is being transcribed in real-time.');
        } catch (error) {
            console.error('Error starting recognition:', error);
            toast.error('Error', 'Could not start speech recognition.');
        }
    }, [selectedLanguage, isListening]);

    // Stop listening
    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }

        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }

        setIsListening(false);
        setAudioLevel(0);
        setInterimTranscript('');
    }, []);

    // Extract keywords from transcription
    const handleExtractKeywords = async () => {
        if (!transcription.trim()) {
            toast.warning('No text', 'Record some speech first to extract keywords.');
            return;
        }

        setIsProcessingKeywords(true);
        try {
            const extractedKeywords = await extractKeywords(transcription, selectedLanguage.split('-')[0]);
            setKeywords(extractedKeywords);
            toast.success('Keywords extracted', `Found ${extractedKeywords.length} keywords.`);
        } catch (error) {
            toast.error('Error', 'Failed to extract keywords.');
        } finally {
            setIsProcessingKeywords(false);
        }
    };

    // Copy transcription
    const copyTranscription = async () => {
        try {
            await navigator.clipboard.writeText(transcription);
            setCopied(true);
            toast.success('Copied!', 'Transcription copied to clipboard.');
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            toast.error('Error', 'Failed to copy text.');
        }
    };

    // Speak transcription
    const speakTranscription = () => {
        if (isSpeaking) {
            cancel();
        } else {
            speak(transcription);
        }
    };

    // Clear everything
    const clearAll = () => {
        setTranscription('');
        setInterimTranscript('');
        setKeywords([]);
    };

    // Language options for speech recognition
    const languageOptions = [
        { value: 'en-US', label: 'English (US)' },
        { value: 'en-GB', label: 'English (UK)' },
        { value: 'hi-IN', label: 'Hindi (हिंदी)' },
        { value: 'es-ES', label: 'Spanish (Español)' },
        { value: 'fr-FR', label: 'French (Français)' },
        { value: 'de-DE', label: 'German (Deutsch)' },
        { value: 'ja-JP', label: 'Japanese (日本語)' },
        { value: 'ko-KR', label: 'Korean (한국어)' },
        { value: 'zh-CN', label: 'Chinese (中文)' },
        { value: 'ar-SA', label: 'Arabic (العربية)' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Voice to Text</h1>
                <p className="text-slate-400">
                    Real-time speech recognition - speak and see your words appear instantly.
                </p>
            </div>

            {/* Browser Support Warning */}
            {!isSupported && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-red-400" />
                    <div>
                        <p className="text-red-400 font-medium">Browser Not Supported</p>
                        <p className="text-sm text-red-300">Please use Chrome, Edge, or Safari for speech recognition.</p>
                    </div>
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Recording Section */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Controls Card */}
                    <Card variant="glass" padding="lg">
                        <div className="flex flex-col items-center">
                            {/* Language Selection */}
                            <div className="w-full max-w-xs mb-8">
                                <Select
                                    label="Recognition Language"
                                    value={selectedLanguage}
                                    onChange={(e) => setSelectedLanguage(e.target.value)}
                                    options={languageOptions}
                                    disabled={isListening}
                                />
                            </div>

                            {/* Recording Button */}
                            <div className="relative mb-8">
                                {/* Audio level ring */}
                                <div
                                    className="absolute inset-0 rounded-full bg-violet-500/30 transition-transform"
                                    style={{
                                        transform: `scale(${1 + audioLevel * 0.5})`,
                                        opacity: isListening ? 0.5 : 0
                                    }}
                                />

                                <button
                                    onClick={isListening ? stopListening : startListening}
                                    disabled={!isSupported}
                                    className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all ${isListening
                                            ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                                            : 'bg-gradient-to-br from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700'
                                        } shadow-xl ${isListening ? 'shadow-red-500/30' : 'shadow-violet-500/30'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {isListening ? (
                                        <Square className="w-12 h-12 text-white" />
                                    ) : (
                                        <Mic className="w-12 h-12 text-white" />
                                    )}
                                </button>
                            </div>

                            {/* Status */}
                            <div className="flex items-center gap-3">
                                <StatusBadge
                                    variant={isListening ? 'error' : 'default'}
                                    dot
                                >
                                    {isListening ? 'Listening... (Real-time)' : 'Ready'}
                                </StatusBadge>
                            </div>

                            {/* Instructions */}
                            <p className="text-sm text-slate-400 mt-4 text-center max-w-md">
                                {isListening
                                    ? 'Speaking... Your words appear in real-time below.'
                                    : 'Click the microphone to start real-time transcription.'}
                            </p>
                        </div>
                    </Card>

                    {/* Transcription Result */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Real-Time Transcription"
                            subtitle="Your words appear as you speak"
                            icon={<Languages className="w-5 h-5" />}
                            action={
                                transcription && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={speakTranscription}
                                            title="Read aloud"
                                        >
                                            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={copyTranscription}
                                            title="Copy"
                                        >
                                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={clearAll}
                                            title="Clear"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )
                            }
                        />

                        <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 min-h-[200px]">
                            {transcription || interimTranscript ? (
                                <p className="text-white leading-relaxed whitespace-pre-wrap">
                                    {transcription}
                                    <span className="text-violet-400 opacity-70">{interimTranscript}</span>
                                </p>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-32 text-center">
                                    <Mic className="w-10 h-10 text-slate-600 mb-3" />
                                    <p className="text-slate-400">
                                        {isListening ? 'Waiting for speech...' : 'Click the button above to start transcribing.'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Extract Keywords Button */}
                        {transcription && (
                            <div className="mt-4">
                                <Button
                                    variant="outline"
                                    onClick={handleExtractKeywords}
                                    isLoading={isProcessingKeywords}
                                    leftIcon={<Lightbulb className="w-4 h-4" />}
                                >
                                    Extract Keywords & Definitions
                                </Button>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Keywords & Explanations */}
                <div className="space-y-6">
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Keywords"
                            subtitle="Click extract to analyze"
                            icon={<Lightbulb className="w-5 h-5" />}
                        />

                        {keywords.length > 0 ? (
                            <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                {keywords.map((keyword, index) => (
                                    <div
                                        key={index}
                                        className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-violet-500/50 transition-colors"
                                    >
                                        <h4 className="font-semibold text-violet-400 mb-2">
                                            {keyword.word}
                                        </h4>
                                        <p className="text-sm text-slate-300 mb-3">
                                            {keyword.definition}
                                        </p>
                                        {keyword.examples.length > 0 && (
                                            <div className="space-y-1">
                                                <p className="text-xs text-slate-500 uppercase tracking-wide">Examples:</p>
                                                {keyword.examples.slice(0, 2).map((example, i) => (
                                                    <p key={i} className="text-sm text-slate-400 italic">
                                                        "{example}"
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 rounded-xl bg-slate-800/50 border border-slate-700/50 border-dashed text-center">
                                <Info className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                <p className="text-sm text-slate-400">
                                    Record speech and click "Extract Keywords" to analyze.
                                </p>
                            </div>
                        )}
                    </Card>

                    {/* Tips */}
                    <Card variant="gradient" padding="md">
                        <h3 className="font-semibold text-white mb-3">💡 Tips for Best Results</h3>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li>• Speak clearly at a normal pace</li>
                            <li>• Use a good quality microphone</li>
                            <li>• Minimize background noise</li>
                            <li>• Pause briefly between sentences</li>
                            <li>• Words appear in real-time as you speak</li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
}
