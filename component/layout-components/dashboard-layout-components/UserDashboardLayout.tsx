'use client';
import React from 'react';
import DesktopMenu from './DesktopMenu';
import { useScreenSize } from '@/hooks/useScreenSize';

export default function DashBoardLayout({
    children
}: {
    children: React.ReactNode;
}) {
    const { width, height, isMobile } = useScreenSize({ mobile: 900 });

    const isTablet = width >= 768 && height < 900;

    const renderMenu = () => {
        if (width === 0) {
            return null; // or a loading spinner
        }
        if (!isMobile) {
            return <DesktopMenu />;
        }
        return null;
    };

    return (
        <main
            className={`bg-white max-w-[1500px] mx-auto ${
                isTablet ? 'py-4' : 'py-8'
            } px-4 md:px-8 overflow-y-auto min-h-[calc(100vh-300px)]`}
        >
            <div className="relative flex gap-8 lg:gap-20 justify-center">
                {renderMenu()}
                <div
                    className={`flex-1 bg-white ${
                        !isMobile ? '' : ''
                    }`}
                >
                    {children}
                </div>
            </div>
        </main>
    );
}
