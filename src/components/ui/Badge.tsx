'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { BADGE_ICONS } from '@/lib/utils';

// ============================================
// Badge Component (Achievement Badge)
// ============================================

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    name: string;
    description?: string;
    icon?: string;
    category?: 'beginner' | 'intermediate' | 'advanced' | 'special';
    size?: 'sm' | 'md' | 'lg';
    unlocked?: boolean;
    showTooltip?: boolean;
}

const Badge: React.FC<BadgeProps> = ({
    className,
    name,
    description,
    icon,
    category = 'beginner',
    size = 'md',
    unlocked = true,
    showTooltip = true,
    ...props
}) => {
    // Category colors
    const categoryColors = {
        beginner: 'from-emerald-500 to-green-600',
        intermediate: 'from-blue-500 to-indigo-600',
        advanced: 'from-purple-500 to-violet-600',
        special: 'from-amber-500 to-orange-600',
    };

    // Size styles
    const sizes = {
        sm: 'w-10 h-10 text-lg',
        md: 'w-14 h-14 text-2xl',
        lg: 'w-20 h-20 text-4xl',
    };

    const displayIcon = icon || BADGE_ICONS[name.toLowerCase().replace(/\s+/g, '-')] || '🏆';

    return (
        <div
            className={cn('relative group', className)}
            {...props}
        >
            {/* Badge circle */}
            <div
                className={cn(
                    'rounded-full flex items-center justify-center',
                    'transition-all duration-300',
                    sizes[size],
                    unlocked
                        ? `bg-gradient-to-br ${categoryColors[category]} shadow-lg`
                        : 'bg-slate-700 opacity-50 grayscale',
                    unlocked && 'hover:scale-110 hover:shadow-xl cursor-pointer'
                )}
            >
                <span role="img" aria-label={name}>
                    {displayIcon}
                </span>
            </div>

            {/* Glow effect for unlocked badges */}
            {unlocked && (
                <div
                    className={cn(
                        'absolute inset-0 rounded-full opacity-0 group-hover:opacity-50',
                        'transition-opacity duration-300 blur-xl',
                        `bg-gradient-to-br ${categoryColors[category]}`
                    )}
                />
            )}

            {/* Tooltip */}
            {showTooltip && (
                <div
                    className={cn(
                        'absolute bottom-full left-1/2 -translate-x-1/2 mb-2',
                        'px-3 py-2 rounded-lg',
                        'bg-slate-900 border border-slate-700',
                        'text-center whitespace-nowrap',
                        'opacity-0 group-hover:opacity-100',
                        'transition-opacity duration-200',
                        'pointer-events-none z-10'
                    )}
                >
                    <p className="text-sm font-medium text-white">{name}</p>
                    {description && (
                        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
                    )}
                    {!unlocked && (
                        <p className="text-xs text-amber-400 mt-1">🔒 Locked</p>
                    )}
                    {/* Arrow */}
                    <div
                        className="absolute top-full left-1/2 -translate-x-1/2 
                       border-4 border-transparent border-t-slate-900"
                    />
                </div>
            )}
        </div>
    );
};

// ============================================
// Status Badge (Pill style)
// ============================================

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
    size?: 'sm' | 'md';
    dot?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
    className,
    variant = 'default',
    size = 'md',
    dot = false,
    children,
    ...props
}) => {
    const variants = {
        default: 'bg-slate-700 text-slate-300',
        success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        error: 'bg-red-500/20 text-red-400 border-red-500/30',
        info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    };

    const dotColors = {
        default: 'bg-slate-400',
        success: 'bg-emerald-400',
        warning: 'bg-amber-400',
        error: 'bg-red-400',
        info: 'bg-blue-400',
    };

    const sizes = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-sm',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border',
                'font-medium',
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        >
            {dot && (
                <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />
            )}
            {children}
        </span>
    );
};

// ============================================
// Badge Collection Display
// ============================================

export interface BadgeCollectionProps extends React.HTMLAttributes<HTMLDivElement> {
    badges: Array<{
        id: string;
        name: string;
        description?: string;
        icon?: string;
        category?: 'beginner' | 'intermediate' | 'advanced' | 'special';
        unlocked?: boolean;
    }>;
    maxDisplay?: number;
    size?: 'sm' | 'md' | 'lg';
}

const BadgeCollection: React.FC<BadgeCollectionProps> = ({
    className,
    badges,
    maxDisplay = 5,
    size = 'md',
    ...props
}) => {
    const displayBadges = badges.slice(0, maxDisplay);
    const remainingCount = badges.length - maxDisplay;

    return (
        <div
            className={cn('flex items-center -space-x-2', className)}
            {...props}
        >
            {displayBadges.map((badge) => (
                <Badge
                    key={badge.id}
                    name={badge.name}
                    description={badge.description}
                    icon={badge.icon}
                    category={badge.category}
                    size={size}
                    unlocked={badge.unlocked}
                    className="ring-2 ring-slate-900"
                />
            ))}
            {remainingCount > 0 && (
                <div
                    className={cn(
                        'rounded-full flex items-center justify-center',
                        'bg-slate-700 text-slate-300 text-sm font-medium',
                        'ring-2 ring-slate-900',
                        size === 'sm' ? 'w-10 h-10' : size === 'md' ? 'w-14 h-14' : 'w-20 h-20'
                    )}
                >
                    +{remainingCount}
                </div>
            )}
        </div>
    );
};

export { Badge, StatusBadge, BadgeCollection };
