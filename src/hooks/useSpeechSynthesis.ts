'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

// ============================================
// useSpeechSynthesis Hook
// ============================================

interface SpeechVoice {
    id: string;
    name: string;
    lang: string;
    default: boolean;
    localService: boolean;
}

interface UseSpeechSynthesisResult {
    // State
    isSupported: boolean;
    isSpeaking: boolean;
    isPaused: boolean;
    voices: SpeechVoice[];
    selectedVoice: SpeechVoice | null;

    // Settings
    rate: number;
    pitch: number;
    volume: number;

    // Actions
    speak: (text: string, options?: SpeakOptions) => void;
    pause: () => void;
    resume: () => void;
    cancel: () => void;

    // Setters
    setVoice: (voiceId: string) => void;
    setRate: (rate: number) => void;
    setPitch: (pitch: number) => void;
    setVolume: (volume: number) => void;
}

interface SpeakOptions {
    voiceId?: string;
    rate?: number;
    pitch?: number;
    volume?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: SpeechSynthesisErrorEvent) => void;
    onPause?: () => void;
    onResume?: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisResult {
    const [isSupported, setIsSupported] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [voices, setVoices] = useState<SpeechVoice[]>([]);
    const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);

    const [rate, setRate] = useState(1);
    const [pitch, setPitch] = useState(1);
    const [volume, setVolume] = useState(1);

    // Check support and load voices
    useEffect(() => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            setIsSupported(false);
            return;
        }

        setIsSupported(true);

        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            const mappedVoices: SpeechVoice[] = availableVoices.map((voice) => ({
                id: voice.voiceURI,
                name: voice.name,
                lang: voice.lang,
                default: voice.default,
                localService: voice.localService,
            }));

            setVoices(mappedVoices);

            // Set default voice
            if (!selectedVoiceId && mappedVoices.length > 0) {
                const defaultVoice = mappedVoices.find(v => v.default) || mappedVoices[0];
                setSelectedVoiceId(defaultVoice.id);
            }
        };

        loadVoices();

        // Voices may load asynchronously
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

        return () => {
            window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
        };
    }, [selectedVoiceId]);

    // Get selected voice object
    const selectedVoice = useMemo(() => {
        return voices.find(v => v.id === selectedVoiceId) || null;
    }, [voices, selectedVoiceId]);

    // Speak function
    const speak = useCallback((text: string, options: SpeakOptions = {}) => {
        if (!isSupported || !text) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Find and set voice
        const voiceId = options.voiceId || selectedVoiceId;
        if (voiceId) {
            const nativeVoice = window.speechSynthesis.getVoices().find(
                v => v.voiceURI === voiceId
            );
            if (nativeVoice) {
                utterance.voice = nativeVoice;
            }
        }

        // Set speech parameters
        utterance.rate = options.rate ?? rate;
        utterance.pitch = options.pitch ?? pitch;
        utterance.volume = options.volume ?? volume;

        // Event handlers
        utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
            options.onStart?.();
        };

        utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
            options.onEnd?.();
        };

        utterance.onerror = (event) => {
            setIsSpeaking(false);
            setIsPaused(false);
            options.onError?.(event);
        };

        utterance.onpause = () => {
            setIsPaused(true);
            options.onPause?.();
        };

        utterance.onresume = () => {
            setIsPaused(false);
            options.onResume?.();
        };

        window.speechSynthesis.speak(utterance);
    }, [isSupported, selectedVoiceId, rate, pitch, volume]);

    // Pause speech
    const pause = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.pause();
        setIsPaused(true);
    }, [isSupported]);

    // Resume speech
    const resume = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.resume();
        setIsPaused(false);
    }, [isSupported]);

    // Cancel speech
    const cancel = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setIsPaused(false);
    }, [isSupported]);

    // Set voice by ID
    const setVoice = useCallback((voiceId: string) => {
        setSelectedVoiceId(voiceId);
    }, []);

    return {
        isSupported,
        isSpeaking,
        isPaused,
        voices,
        selectedVoice,
        rate,
        pitch,
        volume,
        speak,
        pause,
        resume,
        cancel,
        setVoice,
        setRate,
        setPitch,
        setVolume,
    };
}

// ============================================
// Helper: Get voices by language
// ============================================

export function getVoicesByLanguage(
    voices: SpeechVoice[],
    langCode: string
): SpeechVoice[] {
    return voices.filter(voice =>
        voice.lang.toLowerCase().startsWith(langCode.toLowerCase())
    );
}

// ============================================
// Helper: Get voice display name
// ============================================

export function getVoiceDisplayName(voice: SpeechVoice): string {
    // Clean up voice name for display
    let name = voice.name;

    // Remove common prefixes
    name = name.replace(/^(Microsoft |Google |Apple )/i, '');

    // Add language indicator if not obvious
    const langName = new Intl.DisplayNames([voice.lang], { type: 'language' });
    const displayLang = langName.of(voice.lang.split('-')[0]) || voice.lang;

    return `${name} (${displayLang})`;
}
