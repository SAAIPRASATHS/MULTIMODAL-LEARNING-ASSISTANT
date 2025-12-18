'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';

// ============================================
// Login Page
// ============================================

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const toast = useToast();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    // Form validation
    const validateForm = () => {
        const newErrors: typeof errors = {};

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle login
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const result = await login(email, password);

            if (result.success) {
                toast.success('Welcome back!', 'You have been logged in successfully.');
                router.push('/dashboard');
            } else {
                toast.error('Login failed', result.error || 'Please check your credentials.');
                setErrors({ password: result.error });
            }
        } catch (error) {
            toast.error('Error', 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    // Demo login
    const handleDemoLogin = async () => {
        setEmail('demo@example.com');
        setPassword('demo123');

        setIsLoading(true);

        try {
            const result = await login('demo@example.com', 'demo123');

            if (result.success) {
                toast.success('Welcome!', 'You are logged in as a demo user.');
                router.push('/dashboard');
            } else {
                toast.error('Demo login failed', 'Please try again.');
            }
        } catch (error) {
            toast.error('Error', 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Left side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid opacity-20" />
                <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between h-full">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-white">LearnAI</span>
                    </Link>

                    <div>
                        <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
                            Welcome back to your learning journey
                        </h1>
                        <p className="text-lg text-violet-100 mb-8">
                            Continue your progress with AI-powered multimodal learning designed
                            for accessibility and personalized education.
                        </p>

                        <div className="flex items-center gap-4 text-white/80">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>Real-time feedback</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>Adaptive learning</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-sm text-white/60">
                        © 2024 LearnAI. Empowering accessible education.
                    </p>
                </div>
            </div>

            {/* Right side - Login form */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold text-white">LearnAI</span>
                        </Link>
                    </div>

                    <Card variant="glass" padding="lg">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Sign In</h2>
                            <p className="text-slate-400">
                                Enter your credentials to access your account
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Input
                                label="Email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                error={errors.email}
                                leftIcon={<Mail className="w-5 h-5" />}
                                autoComplete="email"
                            />

                            <div className="relative">
                                <Input
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    error={errors.password}
                                    leftIcon={<Lock className="w-5 h-5" />}
                                    rightIcon={
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-slate-400 hover:text-white"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    }
                                    autoComplete="current-password"
                                />
                            </div>

                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center gap-2 text-slate-400">
                                    <input type="checkbox" className="rounded bg-slate-800 border-slate-600" />
                                    Remember me
                                </label>
                                <Link
                                    href="/auth/forgot-password"
                                    className="text-violet-400 hover:text-violet-300 transition-colors"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                isLoading={isLoading}
                                className="w-full"
                                rightIcon={<ArrowRight className="w-5 h-5" />}
                            >
                                Sign In
                            </Button>
                        </form>

                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-700" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-slate-800/50 text-slate-400">or</span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={handleDemoLogin}
                            isLoading={isLoading}
                            className="w-full"
                        >
                            Try Demo Account
                        </Button>

                        <p className="text-center text-slate-400 mt-6">
                            Don't have an account?{' '}
                            <Link
                                href="/auth/register"
                                className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
                            >
                                Sign up
                            </Link>
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
