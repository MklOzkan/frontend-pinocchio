'use client';

import React from 'react';
import Image from 'next/image';
import scrollBg from '@/public/assets/images/Group.png';

interface MenuHeaderProps {
    subtitle: string;
    titleLine1: string;
    titleLine2: string;
}

const MenuHeader: React.FC<MenuHeaderProps> = ({
    subtitle,
    titleLine1,
    titleLine2
}) => {
    return (
        <header className="flex justify-center mb-12 md:mb-34">
            {/* Scroll container - rotated 90deg to make it horizontal */}
            <div className="relative w-full max-w-4xl">
                {/* Scroll background image - rotated to landscape */}
                <div className="relative w-full aspect-[2.5/1] md:aspect-[3/1]">
                    <Image
                        src={scrollBg}
                        alt="Scroll background"
                        fill
                        className="object-contain rotate-90 scale-[2.2] sm:scale-[1.8]"
                        priority
                    />
                </div>

                {/* Text content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 md:px-16">
                    <span className="text-[10px] md:text-sm font-medium uppercase tracking-[0.2em] md:tracking-[0.3em] text-amber-800/70">
                        {subtitle}
                    </span>
                    <h1 className="mt-2 md:mt-3 font-serif text-xl sm:text-3xl md:text-4xl lg:text-5xl italic text-amber-900 leading-tight drop-shadow-sm">
                        {titleLine1}
                        <br />
                        {titleLine2}
                    </h1>
                </div>
            </div>
        </header>
    );
};

export default MenuHeader;
