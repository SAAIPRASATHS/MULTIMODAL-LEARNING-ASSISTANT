'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import { Button, Input, Card, Select } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { SUPPORTED_LANGUAGES, SIGN_LANGUAGES } from '@/lib/utils';

// ============================================
// Register Page
// ============================================

export default function RegisterPage() {
    const router = useRouter();
    const { register } = useAuth();
    const toast = useToast();

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: '',
        preferredLanguage: 'en',
        signLanguage: 'ASL',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Password requirements
    const passwordRequirements = [
        { met: formData.password.length >= 8, text: 'At least 8 characters' },
        { met: /[A-Z]/.test(formData.password), text: 'One uppercase letter' },
        { met: /[a-z]/.test(formData.password), text: 'One lowercase letter' },
        { met: /\d/.test(formData.password), text: 'One number' },
    ];

    // Form validation
    const validateStep1 = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.displayName.trim()) {
            newErrors.displayName = 'Name is required';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle next step
    const handleNextStep = () => {
        if (validateStep1()) {
            setStep(2);
        }
    };

    // Handle registration
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setIsLoading(true);

        try {
            const result = await register(formData.email, formData.password, formData.displayName);

            if (result.success) {
                toast.success('Account created!', 'Welcome to LearnAI. Let\'s start learning!');
                router.push('/dashboard');
            } else {
                toast.error('Registration failed', result.error || 'Please try again.');
                setErrors({ email: result.error || '' });
                setStep(1);
            }
        } catch (error) {
            toast.error('Error', 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    // Update form data
    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Left side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-12 relative overflow-hidden">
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
                            Start your accessible learning journey
                        </h1>
                        <p className="text-lg text-violet-100 mb-8">
                            Create your account and unlock AI-powered learning tools designed
                            specifically for your needs.
                        </p>

                        <div className="space-y-4">
                            {[
                                'Voice-to-text conversion in multiple languages',
                                'Sign language analysis and tutorials',
                                'Emotion-aware adaptive learning',
                                'Gamified progress tracking'
                            ].map((feature, index) => (
                                <div key={index} className="flex items-center gap-3 text-white/80">
                                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-sm text-white/60">
                        © 2024 LearnAI. Empowering accessible education.
                    </p>
                </div>
            </div>

            {/* Right side - Registration form */}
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
                        {/* Step indicator */}
                        <div className="flex items-center justify-center gap-3 mb-8">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 1 ? 'bg-violet-500 text-white' : 'bg-slate-700 text-slate-400'
                                }`}>
                                1
                            </div>
                            <div className={`w-16 h-1 rounded ${step >= 2 ? 'bg-violet-500' : 'bg-slate-700'}`} />
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= 2 ? 'bg-violet-500 text-white' : 'bg-slate-700 text-slate-400'
                                }`}>
                                2
                            </div>
                        </div>

                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">
                                {step === 1 ? 'Create Account' : 'Your Preferences'}
                            </h2>
                            <p className="text-slate-400">
                                {step === 1
                                    ? 'Enter your details to get started'
                                    : 'Customize your learning experience'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {step === 1 ? (
                                <>
                                    <Input
                                        label="Full Name"
                                        type="text"
                                        placeholder="Your name"
                                        value={formData.displayName}
                                        onChange={(e) => updateField('displayName', e.target.value)}
                                        error={errors.displayName}
                                        leftIcon={<User className="w-5 h-5" />}
                                        autoComplete="name"
                                    />

                                    <Input
                                        label="Email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={(e) => updateField('email', e.target.value)}
                                        error={errors.email}
                                        leftIcon={<Mail className="w-5 h-5" />}
                                        autoComplete="email"
                                    />

                                    <div>
                                        <Input
                                            label="Password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="Create a password"
                                            value={formData.password}
                                            onChange={(e) => updateField('password', e.target.value)}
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
                                            autoComplete="new-password"
                                        />

                                        {/* Password requirements */}
                                        {formData.password && (
                                            <div className="mt-3 grid grid-cols-2 gap-2">
                                                {passwordRequirements.map((req, index) => (
                                                    <div
                                                        key={index}
                                                        className={`flex items-center gap-2 text-xs ${req.met ? 'text-emerald-400' : 'text-slate-500'
                                                            }`}
                                                    >
                                                        <CheckCircle className="w-3 h-3" />
                                                        <span>{req.text}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <Input
                                        label="Confirm Password"
                                        type="password"
                                        placeholder="Confirm your password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                                        error={errors.confirmPassword}
                                        leftIcon={<Lock className="w-5 h-5" />}
                                        autoComplete="new-password"
                                    />

                                    <Button
                                        type="button"
                                        variant="primary"
                                        size="lg"
                                        onClick={handleNextStep}
                                        className="w-full"
                                        rightIcon={<ArrowRight className="w-5 h-5" />}
                                    >
                                        Continue
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Select
                                        label="Preferred Language"
                                        value={formData.preferredLanguage}
                                        onChange={(e) => updateField('preferredLanguage', e.target.value)}
                                        options={SUPPORTED_LANGUAGES.map((lang) => ({
                                            value: lang.code,
                                            label: `${lang.name} (${lang.nativeName})`,
                                        }))}
                                    />

                                    <Select
                                        label="Sign Language Preference"
                                        value={formData.signLanguage}
                                        onChange={(e) => updateField('signLanguage', e.target.value)}
                                        options={SIGN_LANGUAGES.map((lang) => ({
                                            value: lang.code,
                                            label: lang.name,
                                        }))}
                                    />

                                    <div className="flex gap-3">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="lg"
                                            onClick={() => setStep(1)}
                                            className="flex-1"
                                        >
                                            Back
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant="primary"
                                            size="lg"
                                            isLoading={isLoading}
                                            className="flex-1"
                                            rightIcon={<ArrowRight className="w-5 h-5" />}
                                        >
                                            Create Account
                                        </Button>
                                    </div>
                                </>
                            )}
                        </form>

                        <p className="text-center text-slate-400 mt-6">
                            Already have an account?{' '}
                            <Link
                                href="/auth/login"
                                className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
                            >
                                Sign in
                            </Link>
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
