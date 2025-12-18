'use client';

import React from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { Navigation } from '@/components/layout/Navigation';

// ============================================
// Providers Component
// Wraps the app with all necessary context providers
// ============================================

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <ToastProvider position="top-right">
                <Navigation>
                    {children}
                </Navigation>
            </ToastProvider>
        </AuthProvider>
    );
}
