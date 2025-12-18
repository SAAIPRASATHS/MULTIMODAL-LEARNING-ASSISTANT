'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, LearningProgress, AccessibilitySettings, Badge } from '@/types';
import {
    signIn as firebaseSignIn,
    register as firebaseRegister,
    logOut as firebaseLogOut,
    resetPassword as firebaseResetPassword,
    onAuthChange,
    getUserProfile,
    updateUserProfile,
    updateLearningProgress as updateFirebaseProgress,
    isFirebaseReady
} from '@/lib/firebase';

// ============================================
// Auth Context Types
// ============================================

interface AuthContextType {
    // State
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;

    // Auth methods
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (email: string, password: string, displayName: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;

    // Profile methods
    updateProfile: (updates: Partial<User>) => Promise<boolean>;
    updateAccessibility: (settings: Partial<AccessibilitySettings>) => Promise<boolean>;
    updateLearningProgress: (progress: Partial<LearningProgress>) => Promise<boolean>;

    // Points & Badges
    addPoints: (points: number) => Promise<void>;
    unlockBadge: (badge: Badge) => Promise<void>;
}

// ============================================
// Default User (for demo mode)
// ============================================

const defaultUser: User = {
    id: 'demo-user',
    email: 'demo@example.com',
    displayName: 'Demo User',
    photoURL: undefined,
    preferredLanguage: 'en',
    accessibilitySettings: {
        highContrast: false,
        largeText: false,
        reduceMotion: false,
        screenReaderOptimized: false,
        signLanguagePreference: 'ASL',
        voiceSpeed: 1.0,
        voicePitch: 1.0,
    },
    learningProgress: {
        totalPoints: 250,
        level: 2,
        completedLessons: ['alphabet-basics'],
        completedQuizzes: [],
        badges: [
            {
                id: 'first-login',
                name: 'First Steps',
                description: 'Welcome to the learning journey!',
                icon: '🎯',
                category: 'beginner',
                unlockedAt: new Date(),
            }
        ],
        streakDays: 1,
        lastActivityAt: new Date(),
        weakAreas: [],
        strongAreas: ['alphabet'],
    },
    createdAt: new Date(),
    lastLoginAt: new Date(),
};

// ============================================
// Auth Context
// ============================================

const AuthContext = createContext<AuthContextType | null>(null);

// ============================================
// Auth Provider
// ============================================

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize auth state
    useEffect(() => {
        // Check localStorage for persisted user (demo mode)
        const storedUser = localStorage.getItem('multimodal-user');
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                // Convert date strings back to Date objects
                parsed.createdAt = new Date(parsed.createdAt);
                parsed.lastLoginAt = new Date(parsed.lastLoginAt);
                parsed.learningProgress.lastActivityAt = new Date(parsed.learningProgress.lastActivityAt);
                parsed.learningProgress.badges = parsed.learningProgress.badges.map((b: Badge) => ({
                    ...b,
                    unlockedAt: new Date(b.unlockedAt)
                }));
                setUser(parsed);
            } catch (e) {
                console.error('Error parsing stored user:', e);
                localStorage.removeItem('multimodal-user');
            }
        }

        // If Firebase is configured, listen for auth changes
        if (isFirebaseReady) {
            const unsubscribe = onAuthChange(async (firebaseUser) => {
                if (firebaseUser) {
                    const profile = await getUserProfile(firebaseUser.uid);
                    if (profile) {
                        setUser(profile);
                        localStorage.setItem('multimodal-user', JSON.stringify(profile));
                    }
                } else {
                    // Keep local user if exists
                }
                setIsLoading(false);
            });

            return unsubscribe;
        } else {
            setIsLoading(false);
        }
    }, []);

    // Persist user to localStorage
    useEffect(() => {
        if (user) {
            localStorage.setItem('multimodal-user', JSON.stringify(user));
        }
    }, [user]);

    // Login
    const login = useCallback(async (email: string, password: string) => {
        setIsLoading(true);

        try {
            const result = await firebaseSignIn(email, password);

            if (result.success && result.user) {
                setUser(result.user);
                return { success: true };
            }

            return { success: false, error: result.error || 'Login failed' };
        } catch (error) {
            return { success: false, error: 'An unexpected error occurred' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Register
    const register = useCallback(async (email: string, password: string, displayName: string) => {
        setIsLoading(true);

        try {
            const result = await firebaseRegister(email, password, displayName);

            if (result.success && result.user) {
                setUser(result.user);
                return { success: true };
            }

            return { success: false, error: result.error || 'Registration failed' };
        } catch (error) {
            return { success: false, error: 'An unexpected error occurred' };
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Logout
    const logout = useCallback(async () => {
        await firebaseLogOut();
        setUser(null);
        localStorage.removeItem('multimodal-user');
    }, []);

    // Reset Password
    const resetPassword = useCallback(async (email: string) => {
        return await firebaseResetPassword(email);
    }, []);

    // Update Profile
    const updateProfile = useCallback(async (updates: Partial<User>) => {
        if (!user) return false;

        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);

        if (isFirebaseReady) {
            return await updateUserProfile(user.id, updates);
        }

        return true;
    }, [user]);

    // Update Accessibility Settings
    const updateAccessibility = useCallback(async (settings: Partial<AccessibilitySettings>) => {
        if (!user) return false;

        const updatedSettings = { ...user.accessibilitySettings, ...settings };
        return await updateProfile({ accessibilitySettings: updatedSettings });
    }, [user, updateProfile]);

    // Update Learning Progress
    const updateLearningProgress = useCallback(async (progress: Partial<LearningProgress>) => {
        if (!user) return false;

        const updatedProgress = {
            ...user.learningProgress,
            ...progress,
            lastActivityAt: new Date()
        };

        setUser((prev) => prev ? { ...prev, learningProgress: updatedProgress } : null);

        if (isFirebaseReady) {
            return await updateFirebaseProgress(user.id, updatedProgress);
        }

        return true;
    }, [user]);

    // Add Points
    const addPoints = useCallback(async (points: number) => {
        if (!user) return;

        const newTotal = user.learningProgress.totalPoints + points;
        const newLevel = calculateLevel(newTotal);

        await updateLearningProgress({
            totalPoints: newTotal,
            level: newLevel,
        });
    }, [user, updateLearningProgress]);

    // Unlock Badge
    const unlockBadge = useCallback(async (badge: Badge) => {
        if (!user) return;

        // Check if already has badge
        if (user.learningProgress.badges.some(b => b.id === badge.id)) {
            return;
        }

        const updatedBadges = [
            ...user.learningProgress.badges,
            { ...badge, unlockedAt: new Date() }
        ];

        await updateLearningProgress({ badges: updatedBadges });
    }, [user, updateLearningProgress]);

    const value: AuthContextType = {
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        resetPassword,
        updateProfile,
        updateAccessibility,
        updateLearningProgress,
        addPoints,
        unlockBadge,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// ============================================
// useAuth Hook
// ============================================

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};

// ============================================
// Helper Functions
// ============================================

function calculateLevel(points: number): number {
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

// Quick login for demo purposes
export const loginAsDemo = async (login: AuthContextType['login']) => {
    return await login('demo@example.com', 'demo123');
};

export { AuthContext };
