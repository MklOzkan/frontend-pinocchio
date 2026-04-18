'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { GalleryPublicResponse } from '@/types/gallery-types';

interface GalleryLightboxProps {
    image: GalleryPublicResponse;
    onClose: () => void;
}

const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
    image,
    onClose
}) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center animate-fadeIn"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" />

            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 md:top-8 md:right-8 z-60 p-3 rounded-full bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 hover:scale-110"
                aria-label="Close lightbox"
            >
                <X size={24} />
            </button>

            {/* Image Container */}
            <div
                className="relative z-55 w-[95vw] h-[85vh] md:w-[90vw] md:h-[90vh] max-w-7xl animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
            >
                <Image
                    src={image.imageUrl}
                    alt={image.title || 'Gallery image'}
                    fill
                    sizes="100vw"
                    className="object-contain drop-shadow-2xl"
                    priority
                />

                {/* Title Badge */}
                {image.title && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 bg-black/70 backdrop-blur-md rounded-full">
                        <p className="font-serif text-lg tracking-wider text-white">
                            {image.title}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GalleryLightbox;
