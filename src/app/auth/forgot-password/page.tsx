'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Zap, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';

// ============================================
// Forgot Password Page
// ============================================

export default function ForgotPasswordPage() {
    const { resetPassword } = useAuth();
    const toast = useToast();

    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState('');

    // Form validation
    const validateEmail = () => {
        if (!email) {
            setError('Email is required');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Please enter a valid email');
            return false;
        }
        setError('');
        return true;
    };

    // Handle reset
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateEmail()) return;

        setIsLoading(true);

        try {
            const result = await resetPassword(email);

            if (result.success) {
                setIsSuccess(true);
                toast.success('Email sent!', 'Check your inbox for reset instructions.');
            } else {
                setError(result.error || 'Failed to send reset email.');
                toast.error('Error', result.error || 'Please try again.');
            }
        } catch (error) {
            setError('An unexpected error occurred.');
            toast.error('Error', 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-white">LearnAI</span>
                    </Link>
                </div>

                <Card variant="glass" padding="lg">
                    {isSuccess ? (
                        // Success state
                        <div className="text-center py-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-6">
                                <CheckCircle className="w-8 h-8 text-emerald-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Check your email</h2>
                            <p className="text-slate-400 mb-6">
                                We've sent a password reset link to<br />
                                <span className="text-white font-medium">{email}</span>
                            </p>
                            <div className="space-y-3">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="w-full"
                                    onClick={() => setIsSuccess(false)}
                                >
                                    Resend Email
                                </Button>
                                <Link href="/auth/login">
                                    <Button
                                        variant="ghost"
                                        size="lg"
                                        className="w-full"
                                        leftIcon={<ArrowLeft className="w-5 h-5" />}
                                    >
                                        Back to Sign In
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        // Form state
                        <>
                            <div className="text-center mb-8">
                                <h2 className="text-2xl font-bold text-white mb-2">Forgot Password?</h2>
                                <p className="text-slate-400">
                                    No worries! Enter your email and we'll send you reset instructions.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <Input
                                    label="Email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (error) setError('');
                                    }}
                                    error={error}
                                    leftIcon={<Mail className="w-5 h-5" />}
                                    autoComplete="email"
                                />

                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="lg"
                                    isLoading={isLoading}
                                    className="w-full"
                                >
                                    Send Reset Link
                                </Button>
                            </form>

                            <div className="mt-6 text-center">
                                <Link
                                    href="/auth/login"
                                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    Back to Sign In
                                </Link>
                            </div>
                        </>
                    )}
                </Card>
            </div>
        </div>
    );
}
