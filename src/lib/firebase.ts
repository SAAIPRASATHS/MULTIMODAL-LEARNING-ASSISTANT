import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
    getAuth,
    Auth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged,
    User as FirebaseUser
} from 'firebase/auth';
import {
    getFirestore,
    Firestore,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs,
    orderBy,
    limit,
    Timestamp
} from 'firebase/firestore';
import {
    getStorage,
    FirebaseStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from 'firebase/storage';
import type { User, LearningProgress, Feedback } from '@/types';

// ============================================
// Firebase Configuration
// ============================================

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if Firebase is configured
const isFirebaseConfigured = Object.values(firebaseConfig).every(
    (value) => value !== undefined && value !== ''
);

// ============================================
// Firebase Initialization
// ============================================

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
    try {
        app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
    } catch (error) {
        console.error('Firebase initialization error:', error);
    }
}

// Export Firebase instances
export { app, auth, db, storage };

// ============================================
// Mock Authentication (for development without Firebase)
// ============================================

const MOCK_USERS: Map<string, { password: string; user: User }> = new Map();

// Initialize with a demo user
const demoUser: User = {
    id: 'demo-user-1',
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
        totalPoints: 500,
        level: 3,
        completedLessons: ['alphabet-basics', 'numbers-1-10'],
        completedQuizzes: ['quiz-alphabet-1'],
        badges: [
            { id: 'first-lesson', name: 'First Steps', description: 'Completed first lesson', icon: '🎯', category: 'beginner', unlockedAt: new Date() }
        ],
        streakDays: 5,
        lastActivityAt: new Date(),
        weakAreas: ['complex-sentences'],
        strongAreas: ['alphabet', 'numbers'],
    },
    createdAt: new Date(),
    lastLoginAt: new Date(),
};

MOCK_USERS.set('demo@example.com', { password: 'demo123', user: demoUser });

// ============================================
// Authentication Functions
// ============================================

export interface AuthResult {
    success: boolean;
    user?: User;
    error?: string;
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResult> {
    // Use Firebase if configured
    if (auth) {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            const userData = await getUserProfile(result.user.uid);
            return { success: true, user: userData };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            return { success: false, error: errorMessage };
        }
    }

    // Fallback to mock authentication
    const mockUser = MOCK_USERS.get(email);
    if (mockUser && mockUser.password === password) {
        mockUser.user.lastLoginAt = new Date();
        return { success: true, user: mockUser.user };
    }

    return { success: false, error: 'Invalid email or password' };
}

/**
 * Register new user
 */
export async function register(
    email: string,
    password: string,
    displayName: string
): Promise<AuthResult> {
    // Use Firebase if configured
    if (auth && db) {
        try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(result.user, { displayName });

            const newUser: User = {
                id: result.user.uid,
                email,
                displayName,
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
                    totalPoints: 0,
                    level: 1,
                    completedLessons: [],
                    completedQuizzes: [],
                    badges: [],
                    streakDays: 0,
                    lastActivityAt: new Date(),
                    weakAreas: [],
                    strongAreas: [],
                },
                createdAt: new Date(),
                lastLoginAt: new Date(),
            };

            await setDoc(doc(db, 'users', result.user.uid), newUser);
            return { success: true, user: newUser };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Registration failed';
            return { success: false, error: errorMessage };
        }
    }

    // Fallback to mock registration
    if (MOCK_USERS.has(email)) {
        return { success: false, error: 'Email already registered' };
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        email,
        displayName,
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
            totalPoints: 0,
            level: 1,
            completedLessons: [],
            completedQuizzes: [],
            badges: [],
            streakDays: 0,
            lastActivityAt: new Date(),
            weakAreas: [],
            strongAreas: [],
        },
        createdAt: new Date(),
        lastLoginAt: new Date(),
    };

    MOCK_USERS.set(email, { password, user: newUser });
    return { success: true, user: newUser };
}

/**
 * Sign out current user
 */
export async function logOut(): Promise<void> {
    if (auth) {
        await signOut(auth);
    }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    if (auth) {
        try {
            await sendPasswordResetEmail(auth, email);
            return { success: true };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Password reset failed';
            return { success: false, error: errorMessage };
        }
    }

    // Mock password reset
    if (MOCK_USERS.has(email)) {
        return { success: true };
    }
    return { success: false, error: 'Email not found' };
}

/**
 * Subscribe to auth state changes
 */
export function onAuthChange(callback: (user: FirebaseUser | null) => void): () => void {
    if (auth) {
        return onAuthStateChanged(auth, callback);
    }
    return () => { };
}

// ============================================
// Firestore Functions
// ============================================

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(userId: string): Promise<User | null> {
    if (db) {
        try {
            const docRef = doc(db, 'users', userId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                return {
                    ...data,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    lastLoginAt: data.lastLoginAt?.toDate() || new Date(),
                    learningProgress: {
                        ...data.learningProgress,
                        lastActivityAt: data.learningProgress?.lastActivityAt?.toDate() || new Date(),
                        badges: data.learningProgress?.badges?.map((b: { unlockedAt: Timestamp }) => ({
                            ...b,
                            unlockedAt: b.unlockedAt?.toDate() || new Date(),
                        })) || [],
                    },
                } as User;
            }
        } catch (error) {
            console.error('Error getting user profile:', error);
        }
    }
    return null;
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: string, updates: Partial<User>): Promise<boolean> {
    if (db) {
        try {
            const docRef = doc(db, 'users', userId);
            await updateDoc(docRef, updates);
            return true;
        } catch (error) {
            console.error('Error updating user profile:', error);
        }
    }
    return false;
}

/**
 * Update learning progress
 */
export async function updateLearningProgress(
    userId: string,
    progress: Partial<LearningProgress>
): Promise<boolean> {
    if (db) {
        try {
            const docRef = doc(db, 'users', userId);
            await updateDoc(docRef, {
                learningProgress: progress,
                'learningProgress.lastActivityAt': new Date()
            });
            return true;
        } catch (error) {
            console.error('Error updating learning progress:', error);
        }
    }
    return false;
}

/**
 * Get leaderboard
 */
export async function getLeaderboard(limitCount: number = 10) {
    if (db) {
        try {
            const q = query(
                collection(db, 'users'),
                orderBy('learningProgress.totalPoints', 'desc'),
                limit(limitCount)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map((doc, index) => ({
                userId: doc.id,
                displayName: doc.data().displayName,
                photoURL: doc.data().photoURL,
                totalPoints: doc.data().learningProgress?.totalPoints || 0,
                rank: index + 1,
            }));
        } catch (error) {
            console.error('Error getting leaderboard:', error);
        }
    }
    return [];
}

/**
 * Submit feedback
 */
export async function submitFeedback(feedback: Omit<Feedback, 'id' | 'createdAt' | 'status'>): Promise<string | null> {
    if (db) {
        try {
            const feedbackRef = doc(collection(db, 'feedback'));
            const feedbackData: Feedback = {
                ...feedback,
                id: feedbackRef.id,
                status: 'pending',
                createdAt: new Date(),
            };
            await setDoc(feedbackRef, feedbackData);
            return feedbackRef.id;
        } catch (error) {
            console.error('Error submitting feedback:', error);
        }
    }
    return null;
}

/**
 * Get user feedback
 */
export async function getUserFeedback(userId: string): Promise<Feedback[]> {
    if (db) {
        try {
            const q = query(
                collection(db, 'feedback'),
                where('userId', '==', userId),
                orderBy('createdAt', 'desc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map((doc) => ({
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
            })) as Feedback[];
        } catch (error) {
            console.error('Error getting feedback:', error);
        }
    }
    return [];
}

// ============================================
// Storage Functions
// ============================================

/**
 * Upload file to Firebase Storage
 */
export async function uploadFile(
    path: string,
    file: File
): Promise<string | null> {
    if (storage) {
        try {
            const storageRef = ref(storage, path);
            await uploadBytes(storageRef, file);
            return await getDownloadURL(storageRef);
        } catch (error) {
            console.error('Error uploading file:', error);
        }
    }
    return null;
}

/**
 * Get file download URL
 */
export async function getFileUrl(path: string): Promise<string | null> {
    if (storage) {
        try {
            const storageRef = ref(storage, path);
            return await getDownloadURL(storageRef);
        } catch (error) {
            console.error('Error getting file URL:', error);
        }
    }
    return null;
}

// Export status
export const isFirebaseReady = isFirebaseConfigured && app !== null;
