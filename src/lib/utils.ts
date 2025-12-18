import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes
 * Combines clsx for conditional classes and tailwind-merge for deduplication
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Format time duration in seconds to readable format
 */
export function formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Generate a random ID
 */
export function generateId(): string {
    return Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
}

/**
 * Debounce function to limit execution rate
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout | null = null;

    return (...args: Parameters<T>) => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

/**
 * Throttle function to limit execution rate
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
    func: T,
    limit: number
): (...args: Parameters<T>) => void {
    let inThrottle = false;

    return (...args: Parameters<T>) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

/**
 * Calculate level from points
 */
export function calculateLevel(points: number): number {
    // Each level requires 100 * level points
    let level = 1;
    let requiredPoints = 100;
    let totalRequired = 0;

    while (points >= totalRequired + requiredPoints) {
        totalRequired += requiredPoints;
        level++;
        requiredPoints = 100 * level;
    }

    return level;
}

/**
 * Calculate progress to next level (0-100)
 */
export function calculateLevelProgress(points: number): number {
    const level = calculateLevel(points);
    let totalRequired = 0;

    for (let i = 1; i < level; i++) {
        totalRequired += 100 * i;
    }

    const pointsInCurrentLevel = points - totalRequired;
    const pointsForNextLevel = 100 * level;

    return Math.round((pointsInCurrentLevel / pointsForNextLevel) * 100);
}

/**
 * Get greeting based on time of day
 */
export function getTimeBasedGreeting(): string {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    if (hour < 21) return 'Good Evening';
    return 'Good Night';
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
}

/**
 * Convert file to base64
 */
export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
}

/**
 * Check if device has camera
 */
export async function hasCamera(): Promise<boolean> {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.some((device) => device.kind === 'videoinput');
    } catch {
        return false;
    }
}

/**
 * Check if device has microphone
 */
export async function hasMicrophone(): Promise<boolean> {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.some((device) => device.kind === 'audioinput');
    } catch {
        return false;
    }
}

/**
 * Get supported languages for the app
 */
export const SUPPORTED_LANGUAGES = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
] as const;

/**
 * Sign language types
 */
export const SIGN_LANGUAGES = [
    { code: 'ASL', name: 'American Sign Language' },
    { code: 'BSL', name: 'British Sign Language' },
    { code: 'ISL', name: 'Indian Sign Language' },
    { code: 'Auslan', name: 'Australian Sign Language' },
] as const;

/**
 * Emotion colors for UI
 */
export const EMOTION_COLORS: Record<string, string> = {
    happy: '#22c55e',
    confused: '#f59e0b',
    focused: '#3b82f6',
    bored: '#6b7280',
    frustrated: '#ef4444',
    neutral: '#a1a1aa',
    engaged: '#8b5cf6',
    disengaged: '#f97316',
};

/**
 * Badge icons mapping
 */
export const BADGE_ICONS: Record<string, string> = {
    'first-lesson': '🎯',
    'streak-7': '🔥',
    'streak-30': '💫',
    'quiz-master': '🏆',
    'sign-expert': '🤟',
    'helper': '🤝',
    'explorer': '🔍',
    'champion': '👑',
};
