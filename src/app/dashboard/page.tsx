'use client';

import React from 'react';
import Link from 'next/link';
import {
    Mic,
    Hand,
    Smile,
    BookOpen,
    MessageSquare,
    Trophy,
    Zap,
    Target,
    TrendingUp,
    Clock,
    Award,
    ArrowRight,
    Flame,
    Star
} from 'lucide-react';
import { Card, CardHeader, StatsCard, Button, ProgressBar, Badge, BadgeCollection } from '@/components/ui';
import { CircularProgress } from '@/components/ui/ProgressBar';
import { useAuth } from '@/contexts/AuthContext';
import { getTimeBasedGreeting, calculateLevelProgress } from '@/lib/utils';

// ============================================
// Dashboard Page
// ============================================

export default function DashboardPage() {
    const { user } = useAuth();
    const greeting = getTimeBasedGreeting();

    // Calculate level progress
    const levelProgress = user ? calculateLevelProgress(user.learningProgress.totalPoints) : 0;
    const nextLevelPoints = user ? 100 * user.learningProgress.level : 100;
    const currentLevelPoints = user ? user.learningProgress.totalPoints % 100 : 0;

    // Quick action modules
    const modules = [
        {
            title: 'Voice to Text',
            description: 'Convert speech to text',
            icon: Mic,
            href: '/voice-to-text',
            gradient: 'from-blue-500 to-cyan-600',
            bgColor: 'bg-blue-500/10',
        },
        {
            title: 'Sign Language',
            description: 'Analyze gestures',
            icon: Hand,
            href: '/sign-language',
            gradient: 'from-emerald-500 to-green-600',
            bgColor: 'bg-emerald-500/10',
        },
        {
            title: 'Emotion Monitor',
            description: 'Real-time feedback',
            icon: Smile,
            href: '/emotion-monitor',
            gradient: 'from-amber-500 to-orange-600',
            bgColor: 'bg-amber-500/10',
        },
        {
            title: 'Tutorials',
            description: 'Learn & practice',
            icon: BookOpen,
            href: '/tutorials',
            gradient: 'from-pink-500 to-rose-600',
            bgColor: 'bg-pink-500/10',
        },
    ];

    // Recent activity mock data
    const recentActivity = [
        { type: 'lesson', title: 'Completed "Alphabet Basics"', time: '2 hours ago', points: 50 },
        { type: 'quiz', title: 'Passed Quiz: Numbers 1-10', time: '5 hours ago', points: 30 },
        { type: 'practice', title: 'Sign Language Practice Session', time: '1 day ago', points: 20 },
    ];

    // Daily challenges
    const challenges = [
        { title: 'Complete 1 lesson', progress: 1, target: 1, completed: true },
        { title: 'Practice for 10 minutes', progress: 8, target: 10, completed: false },
        { title: 'Score 80% on a quiz', progress: 0, target: 1, completed: false },
    ];

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">
                        {greeting}, {user?.displayName?.split(' ')[0] || 'Learner'}! 👋
                    </h1>
                    <p className="text-slate-400">
                        Ready to continue your learning journey? Here's your progress overview.
                    </p>
                </div>

                {/* Streak indicator */}
                {user && (
                    <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-500/30">
                        <Flame className="w-6 h-6 text-orange-400" />
                        <div>
                            <p className="text-sm font-medium text-white">
                                {user.learningProgress.streakDays} Day Streak
                            </p>
                            <p className="text-xs text-slate-400">Keep it going!</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    label="Total Points"
                    value={user?.learningProgress.totalPoints || 0}
                    icon={<Trophy className="w-5 h-5" />}
                    change={{ value: 12, type: 'increase' }}
                />
                <StatsCard
                    label="Current Level"
                    value={`Level ${user?.learningProgress.level || 1}`}
                    icon={<Star className="w-5 h-5" />}
                />
                <StatsCard
                    label="Lessons Completed"
                    value={user?.learningProgress.completedLessons.length || 0}
                    icon={<BookOpen className="w-5 h-5" />}
                />
                <StatsCard
                    label="Badges Earned"
                    value={user?.learningProgress.badges.length || 0}
                    icon={<Award className="w-5 h-5" />}
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Quick Actions & Progress */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Quick Actions */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Quick Actions"
                            subtitle="Jump into a learning module"
                            icon={<Zap className="w-5 h-5" />}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            {modules.map((module) => {
                                const Icon = module.icon;
                                return (
                                    <Link key={module.href} href={module.href}>
                                        <div className={`p-4 rounded-xl ${module.bgColor} border border-slate-700/50 hover:border-violet-500/50 transition-all group cursor-pointer`}>
                                            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${module.gradient} mb-3`}>
                                                <Icon className="w-6 h-6 text-white" />
                                            </div>
                                            <h3 className="font-semibold text-white mb-1 group-hover:text-violet-400 transition-colors">
                                                {module.title}
                                            </h3>
                                            <p className="text-sm text-slate-400">{module.description}</p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </Card>

                    {/* Level Progress */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Level Progress"
                            subtitle={`${currentLevelPoints}/${nextLevelPoints} XP to next level`}
                            icon={<TrendingUp className="w-5 h-5" />}
                        />

                        <div className="flex items-center gap-6">
                            <CircularProgress
                                value={levelProgress}
                                size="lg"
                                variant="default"
                                label="Progress"
                            />

                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-slate-400">Level {user?.learningProgress.level || 1}</span>
                                    <span className="text-sm text-slate-400">Level {(user?.learningProgress.level || 1) + 1}</span>
                                </div>
                                <ProgressBar
                                    value={levelProgress}
                                    variant="gradient"
                                    size="lg"
                                    animated
                                />
                                <p className="text-sm text-slate-400 mt-2">
                                    Earn <span className="text-violet-400 font-medium">{nextLevelPoints - currentLevelPoints} more points</span> to reach the next level
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Recent Activity */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Recent Activity"
                            subtitle="Your latest learning progress"
                            icon={<Clock className="w-5 h-5" />}
                            action={
                                <Link href="/history">
                                    <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                                        View All
                                    </Button>
                                </Link>
                            }
                        />

                        <div className="space-y-3">
                            {recentActivity.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                                            {activity.type === 'lesson' && <BookOpen className="w-5 h-5 text-violet-400" />}
                                            {activity.type === 'quiz' && <Target className="w-5 h-5 text-violet-400" />}
                                            {activity.type === 'practice' && <Hand className="w-5 h-5 text-violet-400" />}
                                        </div>
                                        <div>
                                            <p className="font-medium text-white">{activity.title}</p>
                                            <p className="text-sm text-slate-400">{activity.time}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-emerald-400">+{activity.points} XP</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Right Column - Challenges & Badges */}
                <div className="space-y-6">
                    {/* Daily Challenges */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Daily Challenges"
                            subtitle="Complete for bonus points"
                            icon={<Target className="w-5 h-5" />}
                        />

                        <div className="space-y-4">
                            {challenges.map((challenge, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className={`text-sm ${challenge.completed ? 'text-emerald-400 line-through' : 'text-white'}`}>
                                            {challenge.title}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            {challenge.progress}/{challenge.target}
                                        </span>
                                    </div>
                                    <ProgressBar
                                        value={(challenge.progress / challenge.target) * 100}
                                        variant={challenge.completed ? 'success' : 'default'}
                                        size="sm"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-700/50 text-center">
                            <p className="text-sm text-slate-400">
                                Complete all challenges for <span className="text-amber-400 font-medium">+50 bonus XP</span>
                            </p>
                        </div>
                    </Card>

                    {/* Badges */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Your Badges"
                            subtitle={`${user?.learningProgress.badges.length || 0} earned`}
                            icon={<Award className="w-5 h-5" />}
                            action={
                                <Link href="/badges">
                                    <Button variant="ghost" size="sm">View All</Button>
                                </Link>
                            }
                        />

                        {user && user.learningProgress.badges.length > 0 ? (
                            <div className="flex flex-wrap gap-3 justify-center">
                                {user.learningProgress.badges.map((badge) => (
                                    <Badge
                                        key={badge.id}
                                        name={badge.name}
                                        description={badge.description}
                                        icon={badge.icon}
                                        category={badge.category}
                                        size="md"
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 mb-4">
                                    <Award className="w-8 h-8 text-slate-500" />
                                </div>
                                <p className="text-slate-400">Complete lessons to earn badges!</p>
                            </div>
                        )}
                    </Card>

                    {/* Feedback CTA */}
                    <Card variant="gradient" padding="md">
                        <div className="text-center">
                            <MessageSquare className="w-10 h-10 text-violet-400 mx-auto mb-3" />
                            <h3 className="font-semibold text-white mb-2">Have Feedback?</h3>
                            <p className="text-sm text-slate-400 mb-4">
                                Help us improve the learning experience
                            </p>
                            <Link href="/feedback">
                                <Button variant="outline" size="sm" className="w-full">
                                    Share Feedback
                                </Button>
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
