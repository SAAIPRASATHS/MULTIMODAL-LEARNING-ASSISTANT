'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ============================================
// Input Component
// ============================================

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({
        className,
        type = 'text',
        label,
        error,
        helperText,
        leftIcon,
        rightIcon,
        disabled,
        id,
        ...props
    }, ref) => {
        const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {/* Label */}
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-slate-300 mb-2"
                    >
                        {label}
                    </label>
                )}

                {/* Input wrapper */}
                <div className="relative">
                    {/* Left icon */}
                    {leftIcon && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            {leftIcon}
                        </div>
                    )}

                    {/* Input field */}
                    <input
                        ref={ref}
                        id={inputId}
                        type={type}
                        disabled={disabled}
                        className={cn(
                            'w-full h-11 px-4 py-2 rounded-xl',
                            'bg-slate-800/50 border border-slate-700',
                            'text-white placeholder-slate-500',
                            'transition-all duration-200',
                            'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
                            'hover:border-slate-600',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            leftIcon && 'pl-10',
                            rightIcon && 'pr-10',
                            error && 'border-red-500 focus:ring-red-500',
                            className
                        )}
                        aria-invalid={error ? 'true' : 'false'}
                        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
                        {...props}
                    />

                    {/* Right icon */}
                    {rightIcon && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                            {rightIcon}
                        </div>
                    )}
                </div>

                {/* Error message */}
                {error && (
                    <p
                        id={`${inputId}-error`}
                        className="mt-2 text-sm text-red-400 flex items-center gap-1"
                        role="alert"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </p>
                )}

                {/* Helper text */}
                {helperText && !error && (
                    <p
                        id={`${inputId}-helper`}
                        className="mt-2 text-sm text-slate-500"
                    >
                        {helperText}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

// ============================================
// Textarea Component
// ============================================

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({
        className,
        label,
        error,
        helperText,
        disabled,
        id,
        ...props
    }, ref) => {
        const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {/* Label */}
                {label && (
                    <label
                        htmlFor={textareaId}
                        className="block text-sm font-medium text-slate-300 mb-2"
                    >
                        {label}
                    </label>
                )}

                {/* Textarea field */}
                <textarea
                    ref={ref}
                    id={textareaId}
                    disabled={disabled}
                    className={cn(
                        'w-full min-h-[120px] px-4 py-3 rounded-xl',
                        'bg-slate-800/50 border border-slate-700',
                        'text-white placeholder-slate-500',
                        'transition-all duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
                        'hover:border-slate-600',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        'resize-y',
                        error && 'border-red-500 focus:ring-red-500',
                        className
                    )}
                    aria-invalid={error ? 'true' : 'false'}
                    {...props}
                />

                {/* Error message */}
                {error && (
                    <p className="mt-2 text-sm text-red-400" role="alert">
                        {error}
                    </p>
                )}

                {/* Helper text */}
                {helperText && !error && (
                    <p className="mt-2 text-sm text-slate-500">
                        {helperText}
                    </p>
                )}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';

// ============================================
// Select Component
// ============================================

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({
        className,
        label,
        error,
        options,
        disabled,
        id,
        ...props
    }, ref) => {
        const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="w-full">
                {/* Label */}
                {label && (
                    <label
                        htmlFor={selectId}
                        className="block text-sm font-medium text-slate-300 mb-2"
                    >
                        {label}
                    </label>
                )}

                {/* Select field */}
                <select
                    ref={ref}
                    id={selectId}
                    disabled={disabled}
                    className={cn(
                        'w-full h-11 px-4 py-2 rounded-xl',
                        'bg-slate-800/50 border border-slate-700',
                        'text-white',
                        'transition-all duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
                        'hover:border-slate-600',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        'appearance-none cursor-pointer',
                        error && 'border-red-500 focus:ring-red-500',
                        className
                    )}
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 12px center',
                        backgroundSize: '20px',
                    }}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                {/* Error message */}
                {error && (
                    <p className="mt-2 text-sm text-red-400" role="alert">
                        {error}
                    </p>
                )}
            </div>
        );
    }
);

Select.displayName = 'Select';

export { Input, Textarea, Select };
