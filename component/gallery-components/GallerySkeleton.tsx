'use client';

import React from 'react';

const GallerySkeleton: React.FC = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[...Array(6)].map((_, i) => (
                <div
                    key={i}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent gallery-shimmer" />
                    <div className="absolute bottom-0 inset-x-0 h-16 bg-white p-4">
                        <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default GallerySkeleton;
