'use client';

import React from 'react';

interface GalleryHeaderProps {
    title: string;
    subtitle: string;
    description: string;
}

const GalleryHeader: React.FC<GalleryHeaderProps> = ({
    title,
    subtitle,
    description
}) => {
    return (
        <header className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-3 mb-4">
                <span className="h-px w-8 md:w-12 bg-gradient-to-r from-transparent to-burnt-umber" />
                <span className="text-xs md:text-sm font-medium uppercase tracking-[0.2em] text-burnt-umber">
                    {subtitle}
                </span>
                <span className="h-px w-8 md:w-12 bg-gradient-to-l from-transparent to-burnt-umber" />
            </div>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold text-clr-black tracking-wide">
                {title}
            </h1>
            <p className="mt-4 max-w-xl mx-auto text-sm md:text-base font-light leading-relaxed text-gray-500">
                {description}
            </p>
        </header>
    );
};

export default GalleryHeader;
