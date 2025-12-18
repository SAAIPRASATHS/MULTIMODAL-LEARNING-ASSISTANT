'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================
// Loader Component
// ============================================

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    variant?: 'spinner' | 'dots' | 'pulse' | 'bars';
    color?: 'default' | 'primary' | 'white';
    text?: string;
    fullScreen?: boolean;
}

const Loader: React.FC<LoaderProps> = ({
    className,
    size = 'md',
    variant = 'spinner',
    color = 'primary',
    text,
    fullScreen = false,
    ...props
}) => {
    // Size configurations
    const sizes = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16',
    };

    // Color configurations
    const colors = {
        default: 'text-slate-400',
        primary: 'text-violet-500',
        white: 'text-white',
    };

    // Spinner variant
    const SpinnerLoader = () => (
        <svg
            className={cn('animate-spin', sizes[size], colors[color])}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            role="status"
            aria-label="Loading"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
    );

    // Dots variant
    const DotsLoader = () => {
        const dotSize = {
            sm: 'w-1.5 h-1.5',
            md: 'w-2 h-2',
            lg: 'w-3 h-3',
            xl: 'w-4 h-4',
        };

        return (
            <div className="flex space-x-1.5" role="status" aria-label="Loading">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className={cn(
                            'rounded-full animate-bounce',
                            dotSize[size],
                            color === 'primary' ? 'bg-violet-500' : color === 'white' ? 'bg-white' : 'bg-slate-400'
                        )}
                        style={{ animationDelay: `${i * 0.1}s` }}
                    />
                ))}
            </div>
        );
    };

    // Pulse variant
    const PulseLoader = () => (
        <div
            className={cn('relative', sizes[size])}
            role="status"
            aria-label="Loading"
        >
            <div
                className={cn(
                    'absolute inset-0 rounded-full animate-ping opacity-75',
                    color === 'primary' ? 'bg-violet-500' : color === 'white' ? 'bg-white' : 'bg-slate-400'
                )}
            />
            <div
                className={cn(
                    'relative rounded-full',
                    sizes[size],
                    color === 'primary' ? 'bg-violet-500' : color === 'white' ? 'bg-white' : 'bg-slate-400'
                )}
            />
        </div>
    );

    // Bars variant
    const BarsLoader = () => {
        const barHeight = {
            sm: 'h-4',
            md: 'h-6',
            lg: 'h-8',
            xl: 'h-10',
        };

        return (
            <div className="flex space-x-1 items-end" role="status" aria-label="Loading">
                {[0, 1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className={cn(
                            'w-1 rounded-full animate-pulse',
                            barHeight[size],
                            color === 'primary' ? 'bg-violet-500' : color === 'white' ? 'bg-white' : 'bg-slate-400'
                        )}
                        style={{
                            animationDelay: `${i * 0.1}s`,
                            height: `${60 + Math.sin(i) * 40}%`
                        }}
                    />
                ))}
            </div>
        );
    };

    const LoaderComponent = {
        spinner: SpinnerLoader,
        dots: DotsLoader,
        pulse: PulseLoader,
        bars: BarsLoader,
    }[variant];

    const content = (
        <div
            className={cn(
                'flex flex-col items-center justify-center gap-3',
                className
            )}
            {...props}
        >
            <LoaderComponent />
            {text && (
                <p className={cn(
                    'text-sm font-medium',
                    colors[color]
                )}>
                    {text}
                </p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
                {content}
            </div>
        );
    }

    return content;
};

// ============================================
// Skeleton Loader
// ============================================

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
    width?: string | number;
    height?: string | number;
    lines?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({
    className,
    variant = 'text',
    width,
    height,
    lines = 1,
    ...props
}) => {
    const baseClass = 'animate-pulse bg-slate-700/50';

    const variants = {
        text: 'h-4 rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-none',
        rounded: 'rounded-lg',
    };

    if (variant === 'text' && lines > 1) {
        return (
            <div className={cn('space-y-2', className)} {...props}>
                {Array.from({ length: lines }).map((_, i) => (
                    <div
                        key={i}
                        className={cn(baseClass, variants[variant])}
                        style={{
                            width: i === lines - 1 ? '80%' : width || '100%',
                            height: height || undefined,
                        }}
                    />
                ))}
            </div>
        );
    }

    return (
        <div
            className={cn(baseClass, variants[variant], className)}
            style={{
                width: width || (variant === 'circular' ? height : '100%'),
                height: height || (variant === 'circular' ? 40 : undefined),
            }}
            {...props}
        />
    );
};

// ============================================
// Page Loader
// ============================================

const PageLoader: React.FC = () => (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-violet-500/20 rounded-full" />
                <div className="w-16 h-16 border-4 border-transparent border-t-violet-500 rounded-full animate-spin absolute top-0 left-0" />
            </div>
            <p className="mt-4 text-slate-400 text-sm">Loading...</p>
        </div>
    </div>
);

export { Loader, Skeleton, PageLoader };
