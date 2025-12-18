'use client';

import React, { useState } from 'react';
import {
    Settings as SettingsIcon,
    User,
    Eye,
    Volume2,
    Globe,
    Hand,
    Bell,
    Shield,
    Moon,
    Sun,
    Monitor,
    Save,
    LogOut,
    Trash2
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Select } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { SUPPORTED_LANGUAGES, SIGN_LANGUAGES } from '@/lib/utils';

// ============================================
// Settings Page
// ============================================

export default function SettingsPage() {
    const { user, updateProfile, updateAccessibility, logout } = useAuth();
    const toast = useToast();

    // Form state
    const [displayName, setDisplayName] = useState(user?.displayName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en');

    // Accessibility settings
    const [accessibility, setAccessibility] = useState({
        highContrast: user?.accessibilitySettings?.highContrast || false,
        largeText: user?.accessibilitySettings?.largeText || false,
        reduceMotion: user?.accessibilitySettings?.reduceMotion || false,
        screenReaderOptimized: user?.accessibilitySettings?.screenReaderOptimized || false,
        signLanguagePreference: user?.accessibilitySettings?.signLanguagePreference || 'ASL',
        voiceSpeed: user?.accessibilitySettings?.voiceSpeed || 1.0,
        voicePitch: user?.accessibilitySettings?.voicePitch || 1.0,
    });

    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');

    // Tabs
    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'accessibility', label: 'Accessibility', icon: Eye },
        { id: 'language', label: 'Language', icon: Globe },
        { id: 'notifications', label: 'Notifications', icon: Bell },
    ];

    // Save profile
    const handleSaveProfile = async () => {
        setIsSaving(true);

        try {
            await updateProfile({
                displayName,
                preferredLanguage,
            });
            toast.success('Profile updated', 'Your changes have been saved.');
        } catch (error) {
            toast.error('Error', 'Failed to save changes.');
        } finally {
            setIsSaving(false);
        }
    };

    // Save accessibility settings
    const handleSaveAccessibility = async () => {
        setIsSaving(true);

        try {
            await updateAccessibility(accessibility);
            toast.success('Settings updated', 'Your accessibility preferences have been saved.');
        } catch (error) {
            toast.error('Error', 'Failed to save settings.');
        } finally {
            setIsSaving(false);
        }
    };

    // Toggle accessibility option
    const toggleAccessibility = (key: keyof typeof accessibility) => {
        setAccessibility(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Settings</h1>
                <p className="text-slate-400">
                    Manage your account and customize your learning experience.
                </p>
            </div>

            <div className="grid lg:grid-cols-4 gap-6">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                    <Card variant="glass" padding="md">
                        <nav className="space-y-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                                ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                                                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="border-t border-slate-700/50 mt-4 pt-4">
                            <button
                                onClick={logout}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
                            >
                                <LogOut className="w-5 h-5" />
                                <span className="font-medium">Log Out</span>
                            </button>
                        </div>
                    </Card>
                </div>

                {/* Content */}
                <div className="lg:col-span-3">
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <Card variant="glass" padding="lg">
                            <CardHeader
                                title="Profile Settings"
                                subtitle="Update your personal information"
                                icon={<User className="w-5 h-5" />}
                            />

                            <div className="space-y-6">
                                {/* Avatar */}
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-3xl font-bold text-white">
                                        {displayName.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <Button variant="outline" size="sm">
                                            Change Avatar
                                        </Button>
                                        <p className="text-xs text-slate-500 mt-1">
                                            JPG, PNG, or GIF. Max 2MB.
                                        </p>
                                    </div>
                                </div>

                                <Input
                                    label="Display Name"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="Your name"
                                />

                                <Input
                                    label="Email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    disabled
                                    helperText="Email cannot be changed. Contact support if needed."
                                />

                                <Button
                                    variant="primary"
                                    onClick={handleSaveProfile}
                                    isLoading={isSaving}
                                    leftIcon={<Save className="w-4 h-4" />}
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Accessibility Tab */}
                    {activeTab === 'accessibility' && (
                        <Card variant="glass" padding="lg">
                            <CardHeader
                                title="Accessibility Settings"
                                subtitle="Customize for your needs"
                                icon={<Eye className="w-5 h-5" />}
                            />

                            <div className="space-y-6">
                                {/* Visual settings */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-white">Visual</h3>

                                    <div className="space-y-3">
                                        <label className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <Monitor className="w-5 h-5 text-slate-400" />
                                                <div>
                                                    <p className="font-medium text-white">High Contrast Mode</p>
                                                    <p className="text-sm text-slate-400">Increase contrast for better visibility</p>
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={accessibility.highContrast}
                                                onChange={() => toggleAccessibility('highContrast')}
                                                className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-violet-500"
                                            />
                                        </label>

                                        <label className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl text-slate-400">A</span>
                                                <div>
                                                    <p className="font-medium text-white">Large Text</p>
                                                    <p className="text-sm text-slate-400">Increase text size throughout the app</p>
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={accessibility.largeText}
                                                onChange={() => toggleAccessibility('largeText')}
                                                className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-violet-500"
                                            />
                                        </label>

                                        <label className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <Moon className="w-5 h-5 text-slate-400" />
                                                <div>
                                                    <p className="font-medium text-white">Reduce Motion</p>
                                                    <p className="text-sm text-slate-400">Minimize animations and transitions</p>
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={accessibility.reduceMotion}
                                                onChange={() => toggleAccessibility('reduceMotion')}
                                                className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-violet-500"
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* Sign Language */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-white">Sign Language</h3>

                                    <Select
                                        label="Preferred Sign Language"
                                        value={accessibility.signLanguagePreference}
                                        onChange={(e) => setAccessibility({
                                            ...accessibility,
                                            signLanguagePreference: e.target.value
                                        })}
                                        options={SIGN_LANGUAGES.map((lang) => ({
                                            value: lang.code,
                                            label: lang.name,
                                        }))}
                                    />
                                </div>

                                {/* Voice settings */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-white">Voice & Audio</h3>

                                    <div>
                                        <label className="text-sm text-slate-400 mb-2 block">
                                            Voice Speed: {accessibility.voiceSpeed.toFixed(1)}x
                                        </label>
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={accessibility.voiceSpeed}
                                            onChange={(e) => setAccessibility({
                                                ...accessibility,
                                                voiceSpeed: parseFloat(e.target.value)
                                            })}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm text-slate-400 mb-2 block">
                                            Voice Pitch: {accessibility.voicePitch.toFixed(1)}
                                        </label>
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={accessibility.voicePitch}
                                            onChange={(e) => setAccessibility({
                                                ...accessibility,
                                                voicePitch: parseFloat(e.target.value)
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                <Button
                                    variant="primary"
                                    onClick={handleSaveAccessibility}
                                    isLoading={isSaving}
                                    leftIcon={<Save className="w-4 h-4" />}
                                >
                                    Save Accessibility Settings
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Language Tab */}
                    {activeTab === 'language' && (
                        <Card variant="glass" padding="lg">
                            <CardHeader
                                title="Language & Region"
                                subtitle="Set your preferred language"
                                icon={<Globe className="w-5 h-5" />}
                            />

                            <div className="space-y-6">
                                <Select
                                    label="Interface Language"
                                    value={preferredLanguage}
                                    onChange={(e) => setPreferredLanguage(e.target.value)}
                                    options={SUPPORTED_LANGUAGES.map((lang) => ({
                                        value: lang.code,
                                        label: `${lang.name} (${lang.nativeName})`,
                                    }))}
                                />

                                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                                    <p className="text-blue-400 text-sm">
                                        💡 Changing the language will translate the interface and learning content
                                        to your preferred language where available.
                                    </p>
                                </div>

                                <Button
                                    variant="primary"
                                    onClick={handleSaveProfile}
                                    isLoading={isSaving}
                                    leftIcon={<Save className="w-4 h-4" />}
                                >
                                    Save Language Preference
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Notifications Tab */}
                    {activeTab === 'notifications' && (
                        <Card variant="glass" padding="lg">
                            <CardHeader
                                title="Notification Preferences"
                                subtitle="Control how we notify you"
                                icon={<Bell className="w-5 h-5" />}
                            />

                            <div className="space-y-4">
                                {[
                                    { id: 'dailyReminder', label: 'Daily Learning Reminder', description: 'Get reminded to practice daily' },
                                    { id: 'newContent', label: 'New Content', description: 'When new lessons are available' },
                                    { id: 'achievements', label: 'Achievements', description: 'Badge unlocks and milestones' },
                                    { id: 'tips', label: 'Learning Tips', description: 'Helpful tips based on your progress' },
                                ].map((notification) => (
                                    <label
                                        key={notification.id}
                                        className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 cursor-pointer"
                                    >
                                        <div>
                                            <p className="font-medium text-white">{notification.label}</p>
                                            <p className="text-sm text-slate-400">{notification.description}</p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            defaultChecked
                                            className="w-5 h-5 rounded bg-slate-700 border-slate-600 text-violet-500"
                                        />
                                    </label>
                                ))}

                                <Button
                                    variant="primary"
                                    leftIcon={<Save className="w-4 h-4" />}
                                >
                                    Save Notification Settings
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Danger Zone */}
                    <Card variant="glass" padding="lg" className="mt-6 border-red-500/20">
                        <CardHeader
                            title="Danger Zone"
                            subtitle="Irreversible actions"
                            icon={<Shield className="w-5 h-5 text-red-400" />}
                        />

                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-white">Delete Account</p>
                                        <p className="text-sm text-slate-400">
                                            Permanently delete your account and all data.
                                        </p>
                                    </div>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        leftIcon={<Trash2 className="w-4 h-4" />}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
