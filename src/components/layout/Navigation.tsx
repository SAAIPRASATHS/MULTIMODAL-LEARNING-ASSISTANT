'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    Home,
    Mic,
    Hand,
    Smile,
    BookOpen,
    MessageSquare,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    User,
    Trophy,
    Zap,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui';
import { CircularProgress } from '@/components/ui/ProgressBar';

// ============================================
// Navigation Items
// ============================================

const navItems = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: Home,
        color: 'from-violet-500 to-purple-600',
    },
    {
        label: 'Voice to Text',
        href: '/voice-to-text',
        icon: Mic,
        color: 'from-blue-500 to-cyan-600',
    },
    {
        label: 'Sign Language',
        href: '/sign-language',
        icon: Hand,
        color: 'from-emerald-500 to-green-600',
    },
    {
        label: 'Emotion Monitor',
        href: '/emotion-monitor',
        icon: Smile,
        color: 'from-amber-500 to-orange-600',
    },
    {
        label: 'Tutorials',
        href: '/tutorials',
        icon: BookOpen,
        color: 'from-pink-500 to-rose-600',
    },
    {
        label: 'Feedback',
        href: '/feedback',
        icon: MessageSquare,
        color: 'from-indigo-500 to-blue-600',
    },
];

// ============================================
// Sidebar Component
// ============================================

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    isOpen,
    onClose,
    isCollapsed,
    onToggleCollapse,
}) => {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const levelProgress = user?.learningProgress.totalPoints
        ? ((user.learningProgress.totalPoints % 100) / 100) * 100
        : 0;

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed top-0 left-0 h-full bg-slate-900/95 backdrop-blur-xl',
                    'border-r border-slate-800 z-50',
                    'transition-all duration-300 ease-out',
                    'flex flex-col',
                    isCollapsed ? 'w-20' : 'w-72',
                    isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-800">
                    {!isCollapsed && (
                        <Link href="/" className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">Learn</h1>
                                <p className="text-xs text-slate-400">Multimodal AI</p>
                            </div>
                        </Link>
                    )}

                    {isCollapsed && (
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mx-auto">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                    )}

                    {/* Close button (mobile) */}
                    <button
                        onClick={onClose}
                        className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400"
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* Collapse button (desktop) */}
                    <button
                        onClick={onToggleCollapse}
                        className="hidden lg:flex p-2 rounded-lg hover:bg-slate-800 text-slate-400"
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <ChevronLeft className={cn(
                            'w-5 h-5 transition-transform',
                            isCollapsed && 'rotate-180'
                        )} />
                    </button>
                </div>

                {/* User info */}
                {user && (
                    <div className={cn(
                        'p-4 border-b border-slate-800',
                        isCollapsed ? 'flex justify-center' : ''
                    )}>
                        {isCollapsed ? (
                            <div className="relative">
                                <CircularProgress value={levelProgress} size="sm" showLabel={false} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-bold text-white">
                                        {user.learningProgress.level}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                        {user.photoURL ? (
                                            <img
                                                src={user.photoURL}
                                                alt={user.displayName}
                                                className="w-full h-full rounded-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-6 h-6 text-white" />
                                        )}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center border-2 border-violet-500">
                                        <span className="text-xs font-bold text-white">
                                            {user.learningProgress.level}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-white truncate">
                                        {user.displayName}
                                    </p>
                                    <div className="flex items-center gap-1 text-sm text-amber-400">
                                        <Trophy className="w-3 h-3" />
                                        <span>{user.learningProgress.totalPoints} pts</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-hide">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-3 rounded-xl',
                                    'transition-all duration-200',
                                    'group relative',
                                    isCollapsed && 'justify-center',
                                    isActive
                                        ? 'bg-gradient-to-r from-violet-600/20 to-indigo-600/20 text-white'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                                )}
                            >
                                {/* Active indicator */}
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-r-full" />
                                )}

                                {/* Icon */}
                                <div className={cn(
                                    'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
                                    'transition-all duration-200',
                                    isActive
                                        ? `bg-gradient-to-br ${item.color}`
                                        : 'bg-slate-800 group-hover:bg-slate-700'
                                )}>
                                    <Icon className="w-5 h-5" />
                                </div>

                                {/* Label */}
                                {!isCollapsed && (
                                    <span className="font-medium">{item.label}</span>
                                )}

                                {/* Tooltip for collapsed state */}
                                {isCollapsed && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 rounded-md text-sm text-white whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                        {item.label}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-3 border-t border-slate-800 space-y-1">
                    <Link
                        href="/settings"
                        onClick={onClose}
                        className={cn(
                            'flex items-center gap-3 px-3 py-3 rounded-xl',
                            'text-slate-400 hover:text-white hover:bg-slate-800/50',
                            'transition-all duration-200',
                            isCollapsed && 'justify-center'
                        )}
                    >
                        <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center">
                            <Settings className="w-5 h-5" />
                        </div>
                        {!isCollapsed && <span className="font-medium">Settings</span>}
                    </Link>

                    {user && (
                        <button
                            onClick={logout}
                            className={cn(
                                'flex items-center gap-3 px-3 py-3 rounded-xl w-full',
                                'text-slate-400 hover:text-red-400 hover:bg-red-500/10',
                                'transition-all duration-200',
                                isCollapsed && 'justify-center'
                            )}
                        >
                            <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center">
                                <LogOut className="w-5 h-5" />
                            </div>
                            {!isCollapsed && <span className="font-medium">Logout</span>}
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
};

// ============================================
// Header Component
// ============================================

interface HeaderProps {
    onMenuClick: () => void;
    isCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, isCollapsed }) => {
    const { user } = useAuth();
    const pathname = usePathname();

    // Get current page title
    const currentItem = navItems.find(item => item.href === pathname);
    const pageTitle = currentItem?.label || 'Dashboard';

    return (
        <header
            className={cn(
                'fixed top-0 right-0 h-16 bg-slate-900/80 backdrop-blur-xl',
                'border-b border-slate-800 z-30',
                'flex items-center justify-between px-4',
                'transition-all duration-300',
                isCollapsed ? 'left-0 lg:left-20' : 'left-0 lg:left-72'
            )}
        >
            {/* Left side */}
            <div className="flex items-center gap-4">
                {/* Mobile menu button */}
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400"
                    aria-label="Open menu"
                >
                    <Menu className="w-6 h-6" />
                </button>

                {/* Page title */}
                <h1 className="text-xl font-semibold text-white">{pageTitle}</h1>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
                {/* Quick stats */}
                {user && (
                    <div className="hidden sm:flex items-center gap-4 mr-4">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-slate-400">
                                {user.learningProgress.streakDays} day streak
                            </span>
                        </div>
                    </div>
                )}

                {/* Login button for non-authenticated users */}
                {!user && (
                    <Link href="/auth/login">
                        <Button variant="primary" size="sm">
                            Sign In
                        </Button>
                    </Link>
                )}
            </div>
        </header>
    );
};

// ============================================
// Main Navigation Wrapper
// ============================================

interface NavigationProps {
    children: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const pathname = usePathname();

    // Check if we're on an auth page (hide sidebar)
    const isAuthPage = pathname?.startsWith('/auth');
    const isLandingPage = pathname === '/';

    if (isAuthPage || isLandingPage) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-slate-900">
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                isCollapsed={isCollapsed}
                onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
            />

            <Header
                onMenuClick={() => setIsSidebarOpen(true)}
                isCollapsed={isCollapsed}
            />

            <main
                className={cn(
                    'pt-16 min-h-screen transition-all duration-300',
                    isCollapsed ? 'lg:ml-20' : 'lg:ml-72'
                )}
            >
                <div className="p-4 lg:p-6">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Navigation;
