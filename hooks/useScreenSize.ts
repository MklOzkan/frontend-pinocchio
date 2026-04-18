// hooks/useScreenSize.ts
'use client';

import { useState, useEffect } from 'react';

interface ScreenSize {
    width: number;
    height: number;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
}

interface CustomBreakpoints {
    mobile?: number;
    desktop?: number;
}

// Default breakpoints
const DEFAULT_BREAKPOINTS = {
    mobile: 768, // < 768px
    desktop: 1024 // >= 1024px
};

export const useScreenSize = (customBreakpoints?: CustomBreakpoints): ScreenSize => {
    const breakpoints = { ...DEFAULT_BREAKPOINTS, ...customBreakpoints };
    const [screenSize, setScreenSize] = useState<ScreenSize>({
        width: 0,
        height: 0,
        isMobile: false,
        isTablet: false,
        isDesktop: false
    });

    useEffect(() => {
        const updateScreenSize = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;

            setScreenSize({
                width,
                height,
                isMobile: width < breakpoints.mobile,
                isTablet: width >= breakpoints.mobile && width < breakpoints.desktop,
                isDesktop: width >= breakpoints.desktop
            });
        };

        // Set initial size
        updateScreenSize();

        // Add event listener
        window.addEventListener('resize', updateScreenSize);

        // Cleanup
        return () => window.removeEventListener('resize', updateScreenSize);
    }, [breakpoints.mobile, breakpoints.desktop]);

    return screenSize;
};
