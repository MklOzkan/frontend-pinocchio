'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import Loading from '@/component/ui/loading';

interface LoadingContextType {
    isGlobalLoading: boolean;
    showLoading: (source?: string) => void;
    hideGlobalLoading: (source?: string) => void;
    setGlobalLoading: (loading: boolean, source?: string) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
    const [isGlobalLoading, setIsGlobalLoading] = useState(false);
    const loadingSourcesRef = React.useRef(new Set<string>());

    const showLoading = useCallback((source: string = 'default') => {
        loadingSourcesRef.current.add(source);
        setIsGlobalLoading(true);
    }, []);

    const hideGlobalLoading = useCallback((source: string = 'default') => {
        loadingSourcesRef.current.delete(source);
        if (loadingSourcesRef.current.size === 0) {
            setIsGlobalLoading(false);
        }
    }, []);

    const setGlobalLoading = useCallback(
        (loading: boolean, source: string = 'default') => {
            if (loading) {
                showLoading(source);
            } else {
                hideGlobalLoading(source);
            }
        },
        [showLoading, hideGlobalLoading]
    );

    return (
        <LoadingContext.Provider
            value={{
                isGlobalLoading,
                showLoading,
                hideGlobalLoading,
                setGlobalLoading
            }}
        >
            {children}
            {/* Global Loading Overlay */}
            {isGlobalLoading && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white">
                    <Loading />
                </div>
            )}
        </LoadingContext.Provider>
    );
}

export function useLoading() {
    const context = useContext(LoadingContext);
    if (context === undefined) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
}
