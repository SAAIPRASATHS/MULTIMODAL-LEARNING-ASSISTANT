'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================
// Progress Bar Component
// ============================================

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
    value: number; // 0-100
    max?: number;
    variant?: 'default' | 'success' | 'warning' | 'error' | 'gradient';
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
    labelPosition?: 'inside' | 'outside' | 'tooltip';
    animated?: boolean;
    striped?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
    className,
    value,
    max = 100,
    variant = 'default',
    size = 'md',
    showLabel = false,
    labelPosition = 'outside',
    animated = true,
    striped = false,
    ...props
}) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    // Variant colors
    const variants = {
        default: 'bg-violet-500',
        success: 'bg-emerald-500',
        warning: 'bg-amber-500',
        error: 'bg-red-500',
        gradient: 'bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500',
    };

    // Size styles
    const sizes = {
        sm: 'h-1.5',
        md: 'h-2.5',
        lg: 'h-4',
    };

    return (
        <div className={cn('w-full', className)} {...props}>
            {/* Label - outside top */}
            {showLabel && labelPosition === 'outside' && (
                <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm text-slate-400">Progress</span>
                    <span className="text-sm font-medium text-white">{Math.round(percentage)}%</span>
                </div>
            )}

            {/* Progress bar container */}
            <div
                className={cn(
                    'w-full rounded-full overflow-hidden',
                    'bg-slate-700/50',
                    sizes[size]
                )}
                role="progressbar"
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={max}
            >
                {/* Progress fill */}
                <div
                    className={cn(
                        'h-full rounded-full relative',
                        'transition-all duration-500 ease-out',
                        variants[variant],
                        striped && 'progress-striped',
                        animated && 'animate-pulse-subtle'
                    )}
                    style={{ width: `${percentage}%` }}
                >
                    {/* Label - inside */}
                    {showLabel && labelPosition === 'inside' && size === 'lg' && percentage > 10 && (
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                            {Math.round(percentage)}%
                        </span>
                    )}

                    {/* Shine effect */}
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                       -translate-x-full animate-shimmer"
                    />
                </div>
            </div>
        </div>
    );
};

// ============================================
// Circular Progress Component
// ============================================

export interface CircularProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value: number; // 0-100
    size?: 'sm' | 'md' | 'lg' | 'xl';
    strokeWidth?: number;
    showLabel?: boolean;
    variant?: 'default' | 'success' | 'warning' | 'error';
    label?: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({
    className,
    value,
    size = 'md',
    strokeWidth,
    showLabel = true,
    variant = 'default',
    label,
    ...props
}) => {
    const percentage = Math.min(Math.max(value, 0), 100);

    // Size configurations
    const sizeConfig = {
        sm: { dimension: 48, stroke: 4, fontSize: 'text-xs' },
        md: { dimension: 64, stroke: 5, fontSize: 'text-sm' },
        lg: { dimension: 96, stroke: 6, fontSize: 'text-lg' },
        xl: { dimension: 128, stroke: 8, fontSize: 'text-2xl' },
    };

    const config = sizeConfig[size];
    const actualStrokeWidth = strokeWidth || config.stroke;
    const radius = (config.dimension - actualStrokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    // Variant colors
    const variants = {
        default: 'stroke-violet-500',
        success: 'stroke-emerald-500',
        warning: 'stroke-amber-500',
        error: 'stroke-red-500',
    };

    return (
        <div
            className={cn('relative inline-flex items-center justify-center', className)}
            {...props}
        >
            <svg
                width={config.dimension}
                height={config.dimension}
                viewBox={`0 0 ${config.dimension} ${config.dimension}`}
                className="transform -rotate-90"
            >
                {/* Background circle */}
                <circle
                    cx={config.dimension / 2}
                    cy={config.dimension / 2}
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={actualStrokeWidth}
                    className="text-slate-700"
                />

                {/* Progress circle */}
                <circle
                    cx={config.dimension / 2}
                    cy={config.dimension / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={actualStrokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className={cn(
                        'transition-all duration-500 ease-out',
                        variants[variant]
                    )}
                />
            </svg>

            {/* Center label */}
            {showLabel && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={cn('font-bold text-white', config.fontSize)}>
                        {Math.round(percentage)}%
                    </span>
                    {label && (
                        <span className="text-xs text-slate-400 mt-0.5">{label}</span>
                    )}
                </div>
            )}
        </div>
    );
};

// ============================================
// Step Progress Component
// ============================================

export interface StepProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    currentStep: number;
    totalSteps: number;
    labels?: string[];
    variant?: 'default' | 'success';
}

const StepProgress: React.FC<StepProgressProps> = ({
    className,
    currentStep,
    totalSteps,
    labels,
    variant = 'default',
    ...props
}) => {
    const variantColors = {
        default: 'bg-violet-500',
        success: 'bg-emerald-500',
    };

    return (
        <div className={cn('w-full', className)} {...props}>
            <div className="flex items-center">
                {Array.from({ length: totalSteps }).map((_, index) => (
                    <React.Fragment key={index}>
                        {/* Step circle */}
                        <div
                            className={cn(
                                'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                                'font-medium text-sm transition-all duration-300',
                                index < currentStep
                                    ? `${variantColors[variant]} text-white`
                                    : index === currentStep
                                        ? 'bg-violet-500/20 border-2 border-violet-500 text-violet-400'
                                        : 'bg-slate-700 text-slate-500'
                            )}
                        >
                            {index < currentStep ? (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                index + 1
                            )}
                        </div>

                        {/* Connector line */}
                        {index < totalSteps - 1 && (
                            <div
                                className={cn(
                                    'flex-1 h-0.5 mx-2 transition-all duration-300',
                                    index < currentStep ? variantColors[variant] : 'bg-slate-700'
                                )}
                            />
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Step labels */}
            {labels && labels.length > 0 && (
                <div className="flex justify-between mt-2">
                    {labels.map((label, index) => (
                        <span
                            key={index}
                            className={cn(
                                'text-xs',
                                index <= currentStep ? 'text-slate-300' : 'text-slate-500'
                            )}
                            style={{ width: `${100 / totalSteps}%`, textAlign: 'center' }}
                        >
                            {label}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export { ProgressBar, CircularProgress, StepProgress };
