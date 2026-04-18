'use client';

import React from 'react';
import { Camera } from 'lucide-react';

interface GalleryEmptyStateProps {
    message: string;
    subMessage?: string;
}

const GalleryEmptyState: React.FC<GalleryEmptyStateProps> = ({
    message,
    subMessage = 'Check back later for updates'
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fadeIn">
            <div className="p-6 mb-6 rounded-full bg-light-brown/10">
                <Camera className="w-12 h-12 text-burnt-umber/60" />
            </div>
            <h3 className="font-serif text-xl text-clr-black mb-2">
                {message}
            </h3>
            <p className="text-sm text-gray-500">{subMessage}</p>
        </div>
    );
};

export default GalleryEmptyState;
