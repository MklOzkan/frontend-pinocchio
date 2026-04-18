'use client';

import React from 'react';
import { toast } from 'sonner';
import {
    FaCheckCircle,
    FaInfoCircle,
    FaExclamationTriangle,
    FaTimesCircle,
    FaTimes
} from 'react-icons/fa';

export type CustomToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface CustomToastProps {
    id: string | number;
    title: string;
    description?: string;
    variant?: CustomToastVariant;
    actionLabel?: string;
    onAction?: () => void;
}

const variantStyles: Record<
    CustomToastVariant,
    { container: string; icon: React.ReactNode }
> = {
    success: {
        container: 'border-burnt-umber/20 bg-white text-burnt-umber shadow-lg',
        icon: <FaCheckCircle className="h-5 w-5 text-burnt-umber" />
    },
    error: {
        container: 'border-red-200 bg-white text-red-700 shadow-lg',
        icon: <FaTimesCircle className="h-5 w-5 text-red-600" />
    },
    info: {
        container: 'border-blue-200 bg-white text-blue-700 shadow-lg',
        icon: <FaInfoCircle className="h-5 w-5 text-blue-600" />
    },
    warning: {
        container: 'border-amber-200 bg-white text-amber-700 shadow-lg',
        icon: <FaExclamationTriangle className="h-5 w-5 text-amber-600" />
    }
};

export default function CustomToast({
    id,
    title,
    description,
    variant = 'info',
    actionLabel,
    onAction
}: CustomToastProps) {
    const styles = variantStyles[variant];

    return (
        <div
            className={`pointer-events-auto w-[360px] max-w-[92vw] rounded-xl border shadow-lg p-4 pr-3 backdrop-blur-sm transition-all duration-300 ease-out transform translate-x-0 animate-slide-in-right ${styles.container} flex justify-center items-start m-auto`}
            role="status"
            aria-live="polite"
        >
            <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">{styles.icon}</div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold leading-5 truncate text-burnt-umber">
                        {title}
                    </p>
                    {description ? (
                        <p className="mt-1 text-xs leading-5 opacity-80 line-clamp-3 text-burnt-umber">
                            {description}
                        </p>
                    ) : null}
                    {actionLabel ? (
                        <div className="mt-3">
                            <button
                                className="cursor-pointer inline-flex items-center rounded-md bg-light-brown px-3 py-1.5 text-xs font-medium text-white hover:bg-light-brown-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burnt-umber/50"
                                onClick={() => {
                                    onAction?.();
                                    toast.dismiss(id);
                                }}
                            >
                                {actionLabel}
                            </button>
                        </div>
                    ) : null}
                </div>
                <button
                    aria-label="Close"
                    className="cursor-pointer ml-2 rounded-md p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
                    onClick={() => toast.dismiss(id)}
                >
                    <FaTimes className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
