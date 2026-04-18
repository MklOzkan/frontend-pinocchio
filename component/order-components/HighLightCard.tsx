import React, { useEffect, useState } from 'react';
import { ProductResponseForUser } from '@/types/category-product-types';
import { LuCircleFadingPlus } from 'react-icons/lu';
import { GoHeartFill, GoHeart } from 'react-icons/go';
import { IoIosInformationCircleOutline } from 'react-icons/io';
import { toast } from 'sonner';
import { useFavorites } from '@/hooks/useFavorites';
import { useTranslations } from 'next-intl';
import { useCampaignContext } from '@/contexts/CampaignContext';
import { useAppAuth } from '@/hooks/useAppAuth';

interface HighLightCardProps {
    product: ProductResponseForUser;
    handleSelectProduct: (product: ProductResponseForUser) => void;
}

export default function HighLightCard({
    product,
    handleSelectProduct
}: HighLightCardProps) {
    const { customerId } = useAppAuth();
    const t = useTranslations('productCard');
    const tCampaign = useTranslations('campaign');
    const userId = customerId ?? null;
    const { getCampaignForProduct } = useCampaignContext();
    const campaignInfo = getCampaignForProduct(product.id);
    const [favoritesList, setFavoritesList] = useState<number[]>([]);
    const { favorites, toggleFavorite } = useFavorites(userId);
    const [isAllergenesOpen, setIsAllergenesOpen] = useState(false);

    const favoritesListMemo = React.useMemo(() => {
        return favorites ? favorites.map((f) => Number(f.productId)) : [];
    }, [favorites]);

    useEffect(() => {
        setFavoritesList(favoritesListMemo);
    }, [favoritesListMemo]);

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.stopPropagation();
        handleSelectProduct(product);
    };

    const formatPrice = (price: number) => {
        return `CHF ${price}`;
    };

    const onToggleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (userId) {
            // toggleFavorite will handle invalidation in useFavorites hook's onSuccess
            toggleFavorite(Number(product.id));
        } else {
            const id = toast.custom(() => (
                <div className="">
                    <div className="pointer-events-auto bg-light-brown p-4 rounded-xl text-white">
                        <p>{t('loginRequiredForFavorites')}</p>
                    </div>
                </div>
            ));
            setTimeout(() => toast.dismiss(id), 2500);
        }
    };

    const isFavorited = favoritesList.includes(product.id);

    return (
        <div className="relative max-w-180 min-h-20 md:min-h-30 h-full bg-white rounded-2xl border border-light-brown p-4 shadow-lg transition-shadow overflow-hidden">
            {/* Allergen Overlay */}
            {isAllergenesOpen && (
                <div className="absolute inset-0 z-20 flex flex-col bg-white/95 backdrop-blur-sm rounded-2xl">
                    <button
                        onClick={() => setIsAllergenesOpen(false)}
                        className="absolute top-3 right-3 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-40"
                        aria-label="Allergeninformationen schließen"
                    >
                        ×
                    </button>
                    <div className="flex-1 flex flex-col justify-center items-center px-5 md:px-6 py-6 md:py-8 text-center space-y-4">
                        <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                            {t('allergens')}
                        </h3>
                        {product.allergens && product.allergens.length > 0 ? (
                            <p className="text-gray-700 text-sm md:text-base">
                                {product.allergens
                                    .map((allergen) => allergen.name)
                                    .join(', ')}
                            </p>
                        ) : (
                            <p className="text-gray-600 text-sm md:text-base">
                                {t('noAllergens')}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Product Info */}
            <div className="flex justify-between space-y-2 py-1 lg:py-3">
                <div className="flex flex-col space-y-2 md:space-y-4 max-w-[90%] md:max-w-[80%]">
                    <h3 className="font-semibold md:font-bold text-black text-sm md:text-lg line-clamp-2">
                        {product.name || 'Unnamed Product'}
                    </h3>

                    {/* {product.description && (
                        <p className="text-xs text-gray-600 line-clamp-2">
                            {product.description}
                        </p>
                    )} */}

                    {/* Mobile: Show ingredients */}
                    {product.defaultMaterials &&
                        product.defaultMaterials.length > 0 && (
                            <p className=" font-medium text-xs text-gray-700 line-clamp-2">
                                {product.defaultMaterials
                                    .map((m) => m.name)
                                    .join(', ')}
                            </p>
                        )}

                    {campaignInfo ? (
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-gray-400 line-through">
                                {formatPrice(campaignInfo.originalPrice)}
                            </span>
                            <span className="font-bold text-sm md:text-base text-light-brown">
                                {formatPrice(campaignInfo.campaignPrice)}
                            </span>
                            {campaignInfo.discountRate && (
                                <span className="bg-orange-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                                    -{campaignInfo.discountRate}%{' '}
                                    {tCampaign('off')}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="font-medium text-sm md:text-base text-gray-700">
                            {formatPrice(product.price || 0)}
                        </span>
                    )}
                </div>

                <div className="flex justify-between gap-2">
                    <div className="flex flex-col space-y-2">
                        {/* Favorite Button */}
                        <button
                            onClick={onToggleFavorite}
                            className="p-1"
                            title={isFavorited ? 'dislike' : 'like'}
                        >
                            {isFavorited ? (
                                <GoHeartFill className="w-5 h-5 lg:w-6 lg:h-6 text-red-500 hover:scale-110 transition-transform duration-300" />
                            ) : (
                                <GoHeart className="w-5 h-5 lg:w-6 lg:h-6 text-black hover:scale-110 transition-transform duration-300" />
                            )}
                        </button>

                        {/* Info Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsAllergenesOpen(true);
                            }}
                            className="p-1 hover:bg-gray-100 rounded-full"
                            title="Product info"
                        >
                            <IoIosInformationCircleOutline className="w-5 h-5 lg:w-6 lg:h-6 text-black hover:text-blue-500" />
                        </button>

                        {/* Add to Cart Button */}
                        <button
                            onClick={handleAddToCart}
                            className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
                            title="Add to cart"
                        >
                            <LuCircleFadingPlus className="w-5 h-5 lg:w-6 lg:h-6 text-black hover:text-green-500" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
