'use client';

import React, { createContext, useContext, useState } from 'react';

interface MobileCartContextType {
    isMobileCartOpen: boolean;
    toggleMobileCart: () => void;
    openMobileCart: () => void;
    closeMobileCart: () => void;
}

const MobileCartContext = createContext<MobileCartContextType | undefined>(
    undefined
);

export function MobileCartProvider({
    children
}: {
    children: React.ReactNode;
}) {
    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

    const toggleMobileCart = () => {
        setIsMobileCartOpen(!isMobileCartOpen);
    };

    const openMobileCart = () => {
        setIsMobileCartOpen(true);
    };

    const closeMobileCart = () => {
        setIsMobileCartOpen(false);
    };

    const value: MobileCartContextType = {
        isMobileCartOpen,
        toggleMobileCart,
        openMobileCart,
        closeMobileCart
    };

    return (
        <MobileCartContext.Provider value={value}>
            {children}
        </MobileCartContext.Provider>
    );
}

export function useMobileCart(): MobileCartContextType {
    const context = useContext(MobileCartContext);
    if (context === undefined) {
        throw new Error(
            'useMobileCart must be used within a MobileCartProvider'
        );
    }
    return context;
}
