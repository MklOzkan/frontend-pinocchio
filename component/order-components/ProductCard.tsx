import React, { useState } from 'react';
import Image from 'next/image';
import { ProductResponseForUser } from '@/types/category-product-types';
import { LuCircleFadingPlus } from 'react-icons/lu';
import { GoHeartFill, GoHeart } from 'react-icons/go';
import { IoIosInformationCircleOutline } from 'react-icons/io';
import { useProductCardLogic } from '@/hooks/useProductCardLogic';
import ProductImageModal from './ProductImageModal';
import { useCampaignContext } from '@/contexts/CampaignContext';
import { useTranslations } from 'next-intl';

interface ProductCardProps {
    product: ProductResponseForUser;
    handleSelectProduct: (product: ProductResponseForUser) => void;
}

export default function ProductCard({
    product,
    handleSelectProduct
}: ProductCardProps) {
    const {
        isFavorited,
        isAllergenesOpen,
        handleAddToCart,
        formatPrice,
        onToggleFavorite,
        openAllergenInfo,
        closeAllergenInfo,
        t
    } = useProductCardLogic({ product, handleSelectProduct });

    const { getCampaignForProduct } = useCampaignContext();
    const tCampaign = useTranslations('campaign');
    const campaignInfo = getCampaignForProduct(product.id);

    const [isImageModalOpen, setIsImageModalOpen] = useState(false);

    const handleImageClick = () => {
        if (product.image) {
            setIsImageModalOpen(true);
        }
    };

    return (
        <div className="relative h-full bg-white rounded-2xl border border-light-brown p-4 shadow-lg transition-shadow overflow-hidden">
            {/* Allergen Overlay */}
            {isAllergenesOpen && (
                <div className="absolute inset-0 z-20 flex flex-col bg-white/95 backdrop-blur-sm rounded-2xl">
                    <button
                        onClick={closeAllergenInfo}
                        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-40"
                        aria-label="Allergeninformationen schließen"
                    >
                        ×
                    </button>
                    <div className="flex-1 flex flex-col justify-center items-center px-6 py-8 text-center space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900">
                            {t('allergens')}
                        </h3>
                        {product.allergens && product.allergens.length > 0 ? (
                            <p className="text-gray-700 text-base">
                                {product.allergens
                                    .map((allergen) => allergen.name)
                                    .join(', ')}
                            </p>
                        ) : (
                            <p className="text-gray-600 text-base">
                                {t('noAllergens')}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Product Info */}
            <div className="flex justify-between">
                <div className="flex flex-col space-y-2 max-w-[85%]">
                    <h3 className="font-bold text-black text-lg line-clamp-2">
                        {product.name || 'Unnamed Product'}
                    </h3>

                    {product.defaultMaterials &&
                        product.defaultMaterials.length > 0 && (
                            <p className="text-sm text-gray-700 line-clamp-2">
                                {product.defaultMaterials
                                    .map((material) => material.name)
                                    .join(', ')}
                            </p>
                        )}

                    {/* {product.description ||
                        (product.description !==
                            'No translation available' && (
                            <p className="text-xs text-gray-600 line-clamp-2">
                                {product.description}
                            </p>
                        ))} */}

                    {campaignInfo ? (
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-gray-400 line-through">
                                {formatPrice(campaignInfo.originalPrice)}
                            </span>
                            <span className="font-bold text-light-brown">
                                {formatPrice(campaignInfo.campaignPrice)}
                            </span>
                            {campaignInfo.discountRate && (
                                <span className="bg-orange-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                                    -{campaignInfo.discountRate}% {tCampaign('off')}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="font-medium text-black">
                            {formatPrice(product.price || 0)}
                        </span>
                    )}
                </div>

                <div className="flex justify-between gap-4">
                    <div className="top-0 space-x-2">
                        <div className="flex flex-col md:flex-row">
                            {/* Favorite Button */}
                            <button
                                onClick={onToggleFavorite}
                                className="p-1"
                                title={isFavorited ? 'dislike' : 'like'}
                            >
                                {isFavorited ? (
                                    <GoHeartFill className="w-5 h-5 md:w-7 md:h-7 text-red-500 hover:scale-110 transition-transform duration-300" />
                                ) : (
                                    <GoHeart className="w-5 h-5 md:w-7 md:h-7 text-black hover:scale-110 transition-transform duration-300" />
                                )}
                            </button>

                            {/* Info Button */}
                            <button
                                onClick={openAllergenInfo}
                                className="p-1 hover:bg-gray-100 rounded-full"
                                title="Product info"
                            >
                                <IoIosInformationCircleOutline className="w-5 h-5 md:w-7 md:h-7 text-black hover:text-blue-500" />
                            </button>

                            {/* Add to Cart Button */}
                            <button
                                onClick={handleAddToCart}
                                className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
                                title="Add to cart"
                            >
                                <LuCircleFadingPlus className="w-5 h-5 md:w-7 md:h-7 text-black hover:text-green-500" />
                            </button>
                        </div>
                    </div>

                    {/* Product Image - Only show if image exists */}
                    {product.image && (
                        <button
                            type="button"
                            onClick={handleImageClick}
                            className="relative w-25 h-25 md:w-30 md:h-30 bg-gray-100 rounded-xl overflow-hidden cursor-zoom-in hover:ring-2 hover:ring-burnt-umber hover:ring-offset-2 transition-all duration-200"
                            aria-label="View full image"
                        >
                            <Image
                                src={product.image}
                                alt={product.name || 'Product image'}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100px, 140px"
                            />
                        </button>
                    )}
                </div>
            </div>

            {/* Image Modal */}
            <ProductImageModal
                product={product}
                isOpen={isImageModalOpen}
                onClose={() => setIsImageModalOpen(false)}
                formatPrice={formatPrice}
            />
        </div>
    );
}
