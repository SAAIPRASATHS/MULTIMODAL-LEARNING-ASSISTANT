'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================
// Card Component
// ============================================

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'glass' | 'gradient' | 'outline';
    hover?: boolean;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({
        className,
        variant = 'default',
        hover = false,
        padding = 'md',
        children,
        ...props
    }, ref) => {
        // Variant styles
        const variants = {
            default: 'bg-slate-800/80 border border-slate-700/50',
            glass: 'bg-slate-800/40 backdrop-blur-xl border border-slate-700/30',
            gradient: 'bg-gradient-to-br from-slate-800/80 via-slate-800/60 to-slate-900/80 border border-slate-700/50',
            outline: 'bg-transparent border-2 border-slate-700 hover:border-violet-500/50',
        };

        // Padding styles
        const paddings = {
            none: 'p-0',
            sm: 'p-4',
            md: 'p-6',
            lg: 'p-8',
        };

        return (
            <div
                ref={ref}
                className={cn(
                    'rounded-2xl',
                    'transition-all duration-300 ease-out',
                    variants[variant],
                    paddings[padding],
                    hover && 'hover:scale-[1.02] hover:shadow-xl hover:shadow-violet-500/10 cursor-pointer',
                    className
                )}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';

// ============================================
// Card Header
// ============================================

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    icon?: React.ReactNode;
}

const CardHeader: React.FC<CardHeaderProps> = ({
    className,
    title,
    subtitle,
    action,
    icon,
    ...props
}) => {
    return (
        <div
            className={cn(
                'flex items-start justify-between gap-4 mb-4',
                className
            )}
            {...props}
        >
            <div className="flex items-start gap-3">
                {icon && (
                    <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400">
                        {icon}
                    </div>
                )}
                <div>
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    {subtitle && (
                        <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
                    )}
                </div>
            </div>
            {action && <div>{action}</div>}
        </div>
    );
};

// ============================================
// Card Content
// ============================================

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> { }

const CardContent: React.FC<CardContentProps> = ({
    className,
    children,
    ...props
}) => {
    return (
        <div className={cn('text-slate-300', className)} {...props}>
            {children}
        </div>
    );
};

// ============================================
// Card Footer
// ============================================

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> { }

const CardFooter: React.FC<CardFooterProps> = ({
    className,
    children,
    ...props
}) => {
    return (
        <div
            className={cn(
                'flex items-center gap-4 mt-6 pt-4 border-t border-slate-700/50',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

// ============================================
// Feature Card (for showcasing features)
// ============================================

export interface FeatureCardProps extends React.HTMLAttributes<HTMLDivElement> {
    icon: React.ReactNode;
    title: string;
    description: string;
    gradient?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
    className,
    icon,
    title,
    description,
    gradient = 'from-violet-500 to-indigo-500',
    ...props
}) => {
    return (
        <div
            className={cn(
                'group relative p-6 rounded-2xl',
                'bg-slate-800/50 backdrop-blur-sm',
                'border border-slate-700/50',
                'hover:border-violet-500/50',
                'transition-all duration-300',
                className
            )}
            {...props}
        >
            {/* Gradient glow on hover */}
            <div
                className={cn(
                    'absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300',
                    `bg-gradient-to-br ${gradient}`
                )}
            />

            {/* Content */}
            <div className="relative">
                <div className={cn(
                    'inline-flex p-3 rounded-xl mb-4',
                    `bg-gradient-to-br ${gradient}`
                )}>
                    {icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
            </div>
        </div>
    );
};

// ============================================
// Stats Card
// ============================================

export interface StatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
    label: string;
    value: string | number;
    change?: {
        value: number;
        type: 'increase' | 'decrease';
    };
    icon?: React.ReactNode;
}

const StatsCard: React.FC<StatsCardProps> = ({
    className,
    label,
    value,
    change,
    icon,
    ...props
}) => {
    return (
        <Card
            variant="glass"
            padding="md"
            className={cn('min-w-[160px]', className)}
            {...props}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-400 mb-1">{label}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                    {change && (
                        <p className={cn(
                            'text-sm mt-1 flex items-center gap-1',
                            change.type === 'increase' ? 'text-emerald-400' : 'text-red-400'
                        )}>
                            <span>{change.type === 'increase' ? '↑' : '↓'}</span>
                            <span>{Math.abs(change.value)}%</span>
                        </p>
                    )}
                </div>
                {icon && (
                    <div className="p-2 rounded-lg bg-slate-700/50 text-slate-400">
                        {icon}
                    </div>
                )}
            </div>
        </Card>
    );
};

export { Card, CardHeader, CardContent, CardFooter, FeatureCard, StatsCard };
