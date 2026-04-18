'use client';

import React, { useEffect, useCallback } from 'react';
import Image from 'next/image';
import { IoClose } from 'react-icons/io5';
import { ProductResponseForUser } from '@/types/category-product-types';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductImageModalProps {
    product: ProductResponseForUser;
    isOpen: boolean;
    onClose: () => void;
    formatPrice: (price: number) => string;
}

export default function ProductImageModal({
    product,
    isOpen,
    onClose,
    formatPrice
}: ProductImageModalProps) {
    // ESC tuşu ile kapatma
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        },
        [onClose]
    );

    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, handleKeyDown]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center"
                    onClick={onClose}
                >
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{
                            type: 'spring',
                            damping: 25,
                            stiffness: 300
                        }}
                        className="relative z-10 w-full h-full md:h-auto md:max-h-[95vh] md:max-w-3xl lg:max-w-4xl md:mx-4 flex flex-col bg-white md:rounded-3xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white transition-all duration-200 backdrop-blur-sm"
                            aria-label="Close"
                        >
                            <IoClose size={24} />
                        </button>

                        {/* Image Container */}
                        <div className="relative w-full h-[50vh] md:h-[60vh] bg-gray-900 flex-shrink-0">
                            {product.image ? (
                                <Image
                                    src={product.image}
                                    alt={product.name || 'Product image'}
                                    fill
                                    className="object-contain"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 800px, 1000px"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500">
                                    <svg
                                        className="w-24 h-24"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                        />
                                    </svg>
                                </div>
                            )}

                            {/* Price Badge */}
                            <div className="absolute bottom-4 right-4 px-4 py-2 bg-light-brown text-white font-bold text-lg md:text-xl rounded-full shadow-lg">
                                {formatPrice(
                                    product.discountedPrice > 0
                                        ? product.discountedPrice
                                        : product.price
                                )}
                            </div>

                            {/* Discount Badge */}
                            {product.discountedPrice > 0 &&
                                product.discountedPrice < product.price && (
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-semibold rounded-full">
                                        -
                                        {Math.round(
                                            ((product.price -
                                                product.discountedPrice) /
                                                product.price) *
                                                100
                                        )}
                                        %
                                    </div>
                                )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 overflow-y-auto p-5 md:p-8 bg-white">
                            {/* Product Name */}
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                                {product.name}
                            </h2>

                            {/* Original Price (if discounted) */}
                            {product.discountedPrice > 0 &&
                                product.discountedPrice < product.price && (
                                    <p className="text-gray-400 line-through text-lg mb-2">
                                        {formatPrice(product.price)}
                                    </p>
                                )}

                            {/* Description */}
                            {product.description && (
                                <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-5">
                                    {product.description}
                                </p>
                            )}

                            {/* Materials/Ingredients */}
                            {product.defaultMaterials &&
                                product.defaultMaterials.length > 0 && (
                                    <div className="border-t border-gray-100 pt-5">
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                            Zutaten
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {product.defaultMaterials.map(
                                                (material, index) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-full"
                                                    >
                                                        {material.name}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Allergens */}
                            {product.allergens &&
                                product.allergens.length > 0 && (
                                    <div className="border-t border-gray-100 pt-5 mt-5">
                                        <h3 className="text-sm font-semibold text-amber-600 uppercase tracking-wider mb-3">
                                            Allergene
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {product.allergens.map(
                                                (allergen, index) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center px-3 py-1.5 bg-amber-50 text-amber-700 text-sm rounded-full border border-amber-200"
                                                    >
                                                        {allergen.name}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
