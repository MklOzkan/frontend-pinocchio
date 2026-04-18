'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Info } from 'lucide-react';
import { GalleryPublicResponse } from '@/types/gallery-types';

interface GalleryCardProps {
    image: GalleryPublicResponse;
    onImageClick: (image: GalleryPublicResponse) => void;
    index: number;
    priority?: boolean;
}

const GalleryCard: React.FC<GalleryCardProps> = ({
    image,
    onImageClick,
    index,
    priority = false
}) => {
    const [showDescription, setShowDescription] = useState(false);

    return (
        <article
            className="gallery-card-animate group relative overflow-hidden rounded-2xl bg-white shadow-md border border-gray-200 transition-all duration-400 hover:shadow-xl hover:-translate-y-1"
            style={{ animationDelay: `${index * 80}ms` }}
        >
            {/* Image Container */}
            <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                    src={image.imageUrl}
                    alt={image.title || 'Gallery image'}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={priority}
                    className={`object-cover transition-all duration-500 group-hover:scale-105 ${
                        showDescription ? 'blur-sm scale-110 brightness-50' : ''
                    }`}
                    onClick={() => !showDescription && onImageClick(image)}
                    style={{ cursor: showDescription ? 'default' : 'pointer' }}
                />

                {/* Description Overlay */}
                {showDescription && image.description && (
                    <div
                        className="absolute inset-0 flex items-center justify-center p-6 animate-fadeIn"
                        onClick={() => setShowDescription(false)}
                    >
                        <p className="max-w-[90%] text-center text-sm md:text-base font-normal leading-relaxed text-white drop-shadow-md">
                            {image.description}
                        </p>
                    </div>
                )}

                {/* Description Toggle Button */}
                {image.description && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowDescription(!showDescription);
                        }}
                        className={`absolute top-3 right-3 z-10 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 border-none ${
                            showDescription
                                ? 'bg-white/95 text-burnt-umber rotate-180'
                                : 'bg-black/40 text-white hover:bg-black/60'
                        }`}
                        aria-label={
                            showDescription
                                ? 'Hide description'
                                : 'Show description'
                        }
                    >
                        <Info size={16} />
                    </button>
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            </div>

            {/* Title Section */}
            <div className="p-4 bg-white">
                <h3 className="font-serif text-lg font-medium text-clr-black truncate">
                    {image.title || 'Untitled'}
                </h3>
                <div className="mt-2 h-0.5 w-10 bg-gradient-to-r from-burnt-umber to-golden-brown rounded-sm transition-all duration-400 group-hover:w-full" />
            </div>
        </article>
    );
};

export default GalleryCard;
