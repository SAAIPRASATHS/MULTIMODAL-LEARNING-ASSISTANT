'use client';

import React, { useState } from 'react';
import {
    MessageSquare,
    Send,
    Upload,
    CheckCircle,
    AlertCircle,
    Lightbulb,
    Bug,
    HelpCircle,
    Hand,
    Clock,
    TrendingUp
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Textarea, Select } from '@/components/ui';
import { StatusBadge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import type { Feedback } from '@/types';

// ============================================
// Feedback Page
// ============================================

// Feedback categories
const feedbackCategories = [
    { value: 'suggestion', label: 'Suggestion', icon: Lightbulb, color: 'text-blue-400' },
    { value: 'bug', label: 'Bug Report', icon: Bug, color: 'text-red-400' },
    { value: 'content-issue', label: 'Content Issue', icon: HelpCircle, color: 'text-amber-400' },
    { value: 'misunderstood-sign', label: 'Misunderstood Sign', icon: Hand, color: 'text-violet-400' },
    { value: 'general', label: 'General Feedback', icon: MessageSquare, color: 'text-slate-400' },
];

// Mock feedback history
const mockFeedbackHistory: Feedback[] = [
    {
        id: '1',
        userId: 'demo-user',
        type: 'suggestion',
        title: 'Add more regional sign languages',
        description: 'It would be great to have support for more regional sign languages like ISL variations.',
        status: 'reviewed',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        response: 'Thank you for your suggestion! We are working on adding more regional variations.',
    },
    {
        id: '2',
        userId: 'demo-user',
        type: 'content-issue',
        title: 'Sign for "Thank you" unclear',
        description: 'The animation for "Thank you" sign is a bit fast and hard to follow.',
        status: 'implemented',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        response: 'We have updated the animation speed. Thank you for your feedback!',
    },
];

export default function FeedbackPage() {
    const { user } = useAuth();
    const toast = useToast();

    // Form state
    const [formData, setFormData] = useState({
        type: 'suggestion',
        title: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [attachments, setAttachments] = useState<File[]>([]);
    const [feedbackHistory, setFeedbackHistory] = useState<Feedback[]>(mockFeedbackHistory);

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            toast.error('Title required', 'Please enter a title for your feedback.');
            return;
        }

        if (!formData.description.trim()) {
            toast.error('Description required', 'Please describe your feedback.');
            return;
        }

        setIsSubmitting(true);

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            const newFeedback: Feedback = {
                id: Date.now().toString(),
                userId: user?.id || 'anonymous',
                type: formData.type as Feedback['type'],
                title: formData.title,
                description: formData.description,
                status: 'pending',
                createdAt: new Date(),
            };

            setFeedbackHistory([newFeedback, ...feedbackHistory]);
            setFormData({ type: 'suggestion', title: '', description: '' });
            setAttachments([]);

            toast.success('Feedback submitted!', 'Thank you for helping us improve.');
        } catch (error) {
            toast.error('Error', 'Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle file attachment
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length + attachments.length > 3) {
            toast.warning('Too many files', 'You can attach up to 3 files.');
            return;
        }
        setAttachments([...attachments, ...files]);
    };

    // Remove attachment
    const removeAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    // Get status badge variant
    const getStatusVariant = (status: Feedback['status']) => {
        switch (status) {
            case 'pending': return 'warning';
            case 'reviewed': return 'info';
            case 'implemented': return 'success';
            case 'closed': return 'default';
            default: return 'default';
        }
    };

    // Get category info
    const getCategoryInfo = (type: string) => {
        return feedbackCategories.find(c => c.value === type) || feedbackCategories[4];
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Feedback & Suggestions</h1>
                <p className="text-slate-400">
                    Help us improve the learning experience. Share your thoughts, report issues, or suggest new features.
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Feedback Form */}
                <div className="lg:col-span-2 space-y-6">
                    <Card variant="glass" padding="lg">
                        <CardHeader
                            title="Submit Feedback"
                            subtitle="We value your input"
                            icon={<MessageSquare className="w-5 h-5" />}
                        />

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Category Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-3">
                                    What type of feedback is this?
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                                    {feedbackCategories.map((category) => {
                                        const Icon = category.icon;
                                        const isSelected = formData.type === category.value;
                                        return (
                                            <button
                                                key={category.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, type: category.value })}
                                                className={`p-3 rounded-xl border transition-all text-center ${isSelected
                                                        ? 'bg-violet-500/20 border-violet-500 text-violet-400'
                                                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
                                                    }`}
                                            >
                                                <Icon className={`w-5 h-5 mx-auto mb-1 ${isSelected ? category.color : ''}`} />
                                                <span className="text-xs">{category.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Title */}
                            <Input
                                label="Title"
                                placeholder="Brief summary of your feedback"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />

                            {/* Description */}
                            <Textarea
                                label="Description"
                                placeholder="Please provide as much detail as possible..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                helperText="The more detail you provide, the better we can address your feedback."
                            />

                            {/* File Attachments */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Attachments (optional)
                                </label>

                                {attachments.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {attachments.map((file, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800 text-sm"
                                            >
                                                <span className="text-slate-300 truncate max-w-[150px]">
                                                    {file.name}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeAttachment(index)}
                                                    className="text-slate-500 hover:text-red-400"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {attachments.length < 3 && (
                                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-slate-700 text-slate-400 hover:border-violet-500 hover:text-violet-400 cursor-pointer transition-colors">
                                        <Upload className="w-4 h-4" />
                                        <span className="text-sm">Add files (images, videos)</span>
                                        <input
                                            type="file"
                                            accept="image/*,video/*"
                                            onChange={handleFileChange}
                                            className="hidden"
                                            multiple
                                        />
                                    </label>
                                )}
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                isLoading={isSubmitting}
                                rightIcon={<Send className="w-5 h-5" />}
                                className="w-full md:w-auto"
                            >
                                Submit Feedback
                            </Button>
                        </form>
                    </Card>

                    {/* Feedback History */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Your Feedback History"
                            subtitle={`${feedbackHistory.length} submissions`}
                            icon={<Clock className="w-5 h-5" />}
                        />

                        {feedbackHistory.length > 0 ? (
                            <div className="space-y-4">
                                {feedbackHistory.map((feedback) => {
                                    const categoryInfo = getCategoryInfo(feedback.type);
                                    const Icon = categoryInfo.icon;

                                    return (
                                        <div
                                            key={feedback.id}
                                            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
                                        >
                                            <div className="flex items-start justify-between gap-4 mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-lg bg-slate-800 ${categoryInfo.color}`}>
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-medium text-white">{feedback.title}</h4>
                                                        <p className="text-xs text-slate-500">
                                                            {new Date(feedback.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <StatusBadge variant={getStatusVariant(feedback.status)}>
                                                    {feedback.status}
                                                </StatusBadge>
                                            </div>

                                            <p className="text-sm text-slate-400 mb-3">{feedback.description}</p>

                                            {feedback.response && (
                                                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                                                    <p className="text-xs text-emerald-400 mb-1">Team Response:</p>
                                                    <p className="text-sm text-slate-300">{feedback.response}</p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                                <p className="text-slate-400">No feedback submitted yet</p>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Stats */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Feedback Stats"
                            icon={<TrendingUp className="w-5 h-5" />}
                        />

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Total Submitted</span>
                                <span className="text-white font-medium">{feedbackHistory.length}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Implemented</span>
                                <span className="text-emerald-400 font-medium">
                                    {feedbackHistory.filter(f => f.status === 'implemented').length}
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                                <span className="text-slate-400">Pending</span>
                                <span className="text-amber-400 font-medium">
                                    {feedbackHistory.filter(f => f.status === 'pending').length}
                                </span>
                            </div>
                        </div>
                    </Card>

                    {/* Guidelines */}
                    <Card variant="glass" padding="md">
                        <CardHeader
                            title="Guidelines"
                            icon={<CheckCircle className="w-5 h-5" />}
                        />

                        <ul className="space-y-3 text-sm text-slate-400">
                            <li className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                Be specific and detailed
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                Include screenshots if relevant
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                One issue per submission
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                                Check if already reported
                            </li>
                        </ul>
                    </Card>

                    {/* FAQ Link */}
                    <Card variant="gradient" padding="md">
                        <h3 className="font-semibold text-white mb-2">Have a question?</h3>
                        <p className="text-sm text-slate-300 mb-4">
                            Check our FAQ section for common questions and answers.
                        </p>
                        <Button variant="outline" className="w-full">
                            View FAQ
                        </Button>
                    </Card>
                </div>
            </div>
        </div>
    );
}
