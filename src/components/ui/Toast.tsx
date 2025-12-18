'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn, generateId } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import type { ToastMessage } from '@/types';

// ============================================
// Toast Component
// ============================================

interface ToastProps extends ToastMessage {
    onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({
    id,
    type,
    title,
    message,
    onClose,
}) => {
    const icons = {
        success: <CheckCircle className="w-5 h-5" />,
        error: <AlertCircle className="w-5 h-5" />,
        warning: <AlertTriangle className="w-5 h-5" />,
        info: <Info className="w-5 h-5" />,
    };

    const colors = {
        success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
        error: 'bg-red-500/10 border-red-500/30 text-red-400',
        warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
        info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    };

    const iconColors = {
        success: 'text-emerald-400',
        error: 'text-red-400',
        warning: 'text-amber-400',
        info: 'text-blue-400',
    };

    return (
        <div
            className={cn(
                'relative flex items-start gap-3 p-4 rounded-xl border',
                'shadow-lg backdrop-blur-sm',
                'animate-slide-in-right',
                colors[type]
            )}
            role="alert"
            aria-live="polite"
        >
            {/* Icon */}
            <div className={cn('flex-shrink-0', iconColors[type])}>
                {icons[type]}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="font-medium text-white">{title}</p>
                {message && (
                    <p className="text-sm text-slate-400 mt-0.5">{message}</p>
                )}
            </div>

            {/* Close button */}
            <button
                onClick={() => onClose(id)}
                className="flex-shrink-0 text-slate-400 hover:text-white transition-colors"
                aria-label="Close notification"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};

// ============================================
// Toast Container
// ============================================

interface ToastContainerProps {
    toasts: ToastMessage[];
    onClose: (id: string) => void;
    position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

const ToastContainer: React.FC<ToastContainerProps> = ({
    toasts,
    onClose,
    position = 'top-right',
}) => {
    const positions = {
        'top-right': 'top-4 right-4',
        'top-left': 'top-4 left-4',
        'bottom-right': 'bottom-4 right-4',
        'bottom-left': 'bottom-4 left-4',
        'top-center': 'top-4 left-1/2 -translate-x-1/2',
        'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
    };

    if (typeof window === 'undefined' || toasts.length === 0) {
        return null;
    }

    return createPortal(
        <div
            className={cn(
                'fixed z-50 flex flex-col gap-2 max-w-sm w-full',
                positions[position]
            )}
            aria-label="Notifications"
        >
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onClose={onClose} />
            ))}
        </div>,
        document.body
    );
};

// ============================================
// Toast Context & Provider
// ============================================

interface ToastContextType {
    toasts: ToastMessage[];
    addToast: (toast: Omit<ToastMessage, 'id'>) => string;
    removeToast: (id: string) => void;
    success: (title: string, message?: string) => string;
    error: (title: string, message?: string) => string;
    warning: (title: string, message?: string) => string;
    info: (title: string, message?: string) => string;
}

const ToastContext = createContext<ToastContextType | null>(null);

export const ToastProvider: React.FC<{
    children: React.ReactNode;
    position?: ToastContainerProps['position'];
}> = ({ children, position = 'top-right' }) => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
        const id = generateId();
        const duration = toast.duration || 5000;

        setToasts((prev) => [...prev, { ...toast, id }]);

        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }

        return id;
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const success = useCallback((title: string, message?: string) => {
        return addToast({ type: 'success', title, message });
    }, [addToast]);

    const error = useCallback((title: string, message?: string) => {
        return addToast({ type: 'error', title, message });
    }, [addToast]);

    const warning = useCallback((title: string, message?: string) => {
        return addToast({ type: 'warning', title, message });
    }, [addToast]);

    const info = useCallback((title: string, message?: string) => {
        return addToast({ type: 'info', title, message });
    }, [addToast]);

    return (
        <ToastContext.Provider
            value={{ toasts, addToast, removeToast, success, error, warning, info }}
        >
            {children}
            <ToastContainer toasts={toasts} onClose={removeToast} position={position} />
        </ToastContext.Provider>
    );
};

// ============================================
// useToast Hook
// ============================================

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }

    return context;
};

export { Toast, ToastContainer };
