// Core Types for Multimodal Learning Assistant

// ============================================
// User & Authentication Types
// ============================================

export interface User {
    id: string;
    email: string;
    displayName: string;
    photoURL?: string;
    preferredLanguage: string;
    accessibilitySettings: AccessibilitySettings;
    learningProgress: LearningProgress;
    createdAt: Date;
    lastLoginAt: Date;
}

export interface AccessibilitySettings {
    highContrast: boolean;
    largeText: boolean;
    reduceMotion: boolean;
    screenReaderOptimized: boolean;
    signLanguagePreference: 'ASL' | 'BSL' | 'ISL' | 'other';
    voiceSpeed: number; // 0.5 to 2.0
    voicePitch: number; // 0.5 to 2.0
}

export interface LearningProgress {
    totalPoints: number;
    level: number;
    completedLessons: string[];
    completedQuizzes: string[];
    badges: Badge[];
    streakDays: number;
    lastActivityAt: Date;
    weakAreas: string[];
    strongAreas: string[];
}

// ============================================
// Badge & Gamification Types
// ============================================

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
    category: 'beginner' | 'intermediate' | 'advanced' | 'special';
    unlockedAt: Date;
}

export interface LeaderboardEntry {
    userId: string;
    displayName: string;
    photoURL?: string;
    totalPoints: number;
    rank: number;
}

// ============================================
// Learning Content Types
// ============================================

export interface Lesson {
    id: string;
    title: string;
    description: string;
    category: 'alphabet' | 'numbers' | 'greetings' | 'common-phrases' | 'emotions' | 'questions';
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    content: LessonContent[];
    estimatedTime: number; // in minutes
    points: number;
}

export interface LessonContent {
    type: 'text' | 'image' | 'video' | 'animation' | 'interactive';
    data: string;
    caption?: string;
    signAnimation?: SignAnimation;
}

export interface SignAnimation {
    id: string;
    name: string;
    frames: string[]; // URLs to animation frames or video
    description: string;
    handShape: string;
    movement: string;
    location: string;
}

export interface Quiz {
    id: string;
    lessonId: string;
    title: string;
    questions: QuizQuestion[];
    passingScore: number;
    timeLimit?: number; // in seconds
    points: number;
}

export interface QuizQuestion {
    id: string;
    type: 'multiple-choice' | 'gesture-recognition' | 'matching' | 'fill-blank';
    question: string;
    media?: {
        type: 'image' | 'video' | 'animation';
        url: string;
    };
    options?: string[];
    correctAnswer: string | string[];
    explanation: string;
    points: number;
}

export interface QuizResult {
    quizId: string;
    userId: string;
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    timeSpent: number;
    completedAt: Date;
    answers: {
        questionId: string;
        userAnswer: string;
        isCorrect: boolean;
    }[];
}

// ============================================
// Voice & Speech Types
// ============================================

export interface TranscriptionResult {
    text: string;
    confidence: number;
    language: string;
    keywords: Keyword[];
    timestamp: Date;
}

export interface Keyword {
    word: string;
    definition: string;
    examples: string[];
    signAnimation?: SignAnimation;
}

export interface VoiceSettings {
    language: string;
    voiceId: string;
    speed: number;
    pitch: number;
    volume: number;
}

// ============================================
// Sign Language Analysis Types
// ============================================

export interface SignAnalysisResult {
    detectedSign: string;
    confidence: number;
    alternativeMeanings: string[];
    textTranslation: string;
    suggestions: string[];
    relatedSigns: SignAnimation[];
}

export interface GestureRecognitionResult {
    isCorrect: boolean;
    accuracy: number;
    feedback: string;
    tips: string[];
    expectedSign: string;
    detectedSign: string;
}

// ============================================
// Emotion & Face Analysis Types
// ============================================

export type EmotionType =
    | 'happy'
    | 'confused'
    | 'focused'
    | 'bored'
    | 'frustrated'
    | 'neutral'
    | 'engaged'
    | 'disengaged';

export interface EmotionAnalysisResult {
    primaryEmotion: EmotionType;
    confidence: number;
    allEmotions: {
        emotion: EmotionType;
        score: number;
    }[];
    engagementLevel: number; // 0-100
    recommendedAction?: 'simplify' | 'encourage' | 'take-break' | 'continue' | 'challenge';
    timestamp: Date;
}

export interface EmotionHistory {
    userId: string;
    sessionId: string;
    emotions: EmotionAnalysisResult[];
    averageEngagement: number;
    confusionPoints: number; // timestamps when confusion was detected
}

// ============================================
// AI Explanation Types
// ============================================

export interface ExplanationRequest {
    concept: string;
    context: string;
    previousAttempts: number;
    userLevel: 'beginner' | 'intermediate' | 'advanced';
    preferredFormat: ('text' | 'visual' | 'sign' | 'audio')[];
    language: string;
}

export interface ExplanationResponse {
    simplifiedText: string;
    visualAids: {
        type: 'image' | 'diagram' | 'animation';
        url: string;
        caption: string;
    }[];
    signAnimation?: SignAnimation;
    audioNarration?: string;
    examples: string[];
    relatedConcepts: string[];
    checkUnderstanding: QuizQuestion;
}

// ============================================
// Feedback Types
// ============================================

export interface Feedback {
    id: string;
    userId: string;
    type: 'suggestion' | 'bug' | 'content-issue' | 'misunderstood-sign' | 'general';
    title: string;
    description: string;
    attachments?: string[];
    status: 'pending' | 'reviewed' | 'implemented' | 'closed';
    createdAt: Date;
    response?: string;
}

export interface TrendAnalysis {
    commonIssues: {
        issue: string;
        frequency: number;
        category: string;
    }[];
    recommendedImprovements: string[];
    userSatisfactionScore: number;
    topRequestedFeatures: string[];
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
    };
    timestamp: Date;
}

// ============================================
// Component Props Types
// ============================================

export interface ToastMessage {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    duration?: number;
}

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface MediaDevice {
    deviceId: string;
    label: string;
    kind: 'audioinput' | 'videoinput' | 'audiooutput';
}
