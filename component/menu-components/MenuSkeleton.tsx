'use client';

import React from 'react';

const MenuSkeleton: React.FC = () => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent menu-shimmer" />
                </div>
            ))}
        </div>
    );
};

export default MenuSkeleton;
