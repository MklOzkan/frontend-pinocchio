import React, { useState } from 'react';
import Image from 'next/image';
import { ProductResponseForUser } from '@/types/category-product-types';
import { LuCircleFadingPlus } from 'react-icons/lu';
import { GoHeartFill, GoHeart } from 'react-icons/go';
import { IoIosInformationCircleOutline } from 'react-icons/io';
import { useProductCardLogic } from '@/hooks/useProductCardLogic';
import ProductImageModal from '../ProductImageModal';
import { useCampaignContext } from '@/contexts/CampaignContext';
import { useTranslations } from 'next-intl';

interface MobileProductCardProps {
    product: ProductResponseForUser;
    handleSelectProduct: (product: ProductResponseForUser) => void;
}

export default function MobileProductCard({
    product,
    handleSelectProduct
}: MobileProductCardProps) {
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
        <div className="relative min-h-20 bg-white rounded-2xl border border-light-brown shadow-lg transition-shadow">
            {/* Allergen Overlay */}
            {isAllergenesOpen && (
                <div className="absolute inset-0 z-20 flex flex-col bg-white/95 backdrop-blur-sm rounded-2xl overflow-hidden">
                    <button
                        onClick={closeAllergenInfo}
                        className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-40"
                        aria-label="Allergeninformationen schließen"
                    >
                        ×
                    </button>
                    <div className="flex-1 flex flex-col justify-center items-center px-5 py-6 text-center space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {t('allergens')}
                        </h3>
                        {product.allergens && product.allergens.length > 0 ? (
                            <p className="text-gray-700 text-sm">
                                {product.allergens.map((allergen) => allergen.name).join(', ')}
                            </p>
                        ) : (
                            <p className="text-gray-600 text-sm">
                                {t('noAllergens')}
                            </p>
                        )}
                    </div>
                </div>
            )}

            <div className="flex h-full items-center">
                {/* Product Info - Left side */}
                <div className="flex-1 flex flex-col justify-center space-y-1 py-2 pl-2">
                    {/* Product Name and Buttons */}
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-black text-sm line-clamp-2">
                            {product.name || 'Unnamed Product'}
                        </h3>

                        {/* Buttons group */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                            {/* Info Button */}
                            <button
                                onClick={openAllergenInfo}
                                className="p-1 hover:bg-gray-100 rounded-full"
                                title="Product info"
                            >
                                <IoIosInformationCircleOutline className="w-5 h-5 text-black hover:text-blue-500" />
                            </button>

                            {/* Like Button */}
                            <button
                                onClick={onToggleFavorite}
                                className="p-1 hover:bg-gray-100 rounded-full"
                                title={isFavorited ? 'dislike' : 'like'}
                            >
                                {isFavorited ? (
                                    <GoHeartFill className="w-5 h-5 text-red-500" />
                                ) : (
                                    <GoHeart className="w-5 h-5 text-black" />
                                )}
                            </button>

                            {/* Add to Cart Button */}
                            <button
                                onClick={handleAddToCart}
                                className="p-1 hover:bg-gray-100 rounded-full"
                                title="Add to cart"
                            >
                                <LuCircleFadingPlus className="w-5 h-5 text-black hover:text-green-500" />
                            </button>
                        </div>
                    </div>

                    {product.defaultMaterials && product.defaultMaterials.length > 0 && (
                        <p className="font-medium text-xs text-gray-700 line-clamp-2">
                            {product.defaultMaterials.map((m) => m.name).join(', ')}
                        </p>
                    )}

                    {campaignInfo ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-gray-400 line-through">
                                {formatPrice(campaignInfo.originalPrice)}
                            </span>
                            <span className="font-bold text-light-brown text-sm">
                                {formatPrice(campaignInfo.campaignPrice)}
                            </span>
                            {campaignInfo.discountRate && (
                                <span className="bg-orange-500 text-white text-[9px] font-semibold px-1 py-0.5 rounded-full">
                                    -{campaignInfo.discountRate}% {tCampaign('off')}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="font-semibold text-gray-700 text-sm">
                            {formatPrice(product.price || 0)}
                        </span>
                    )}
                </div>

                {/* Image Container - Right side - Only show if image exists */}
                {product.image && (
                    <button
                        type="button"
                        onClick={handleImageClick}
                        className="relative w-20 h-20 flex-shrink-0 m-3 rounded-xl overflow-hidden bg-gray-100 cursor-zoom-in active:scale-95 transition-transform duration-150"
                        aria-label="View full image"
                    >
                        <Image
                            src={product.image}
                            alt={product.name || 'Product image'}
                            fill
                            sizes="80px"
                            className="object-cover"
                        />
                    </button>
                )}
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
