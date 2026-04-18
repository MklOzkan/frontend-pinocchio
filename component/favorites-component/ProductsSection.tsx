import {
    Category,
    ProductResponseForUser
} from '@/types/category-product-types';
import React from 'react';
import ProductCard from '../order-components/ProductCard';
import MobileProductCard from '../order-components/mobil/MobileProductCard';
import { useTranslations } from 'next-intl';
import { useScreenSize } from '@/hooks/useScreenSize';

interface ProductsSectionProps {
    hasFavorites: boolean;
    products: ProductResponseForUser[];
    selectedCategoryData?: Category | undefined;
    handleSelectProduct: (product: ProductResponseForUser) => void;
}

export default function ProductsSection({
    hasFavorites,
    products,
    handleSelectProduct
}: ProductsSectionProps) {
    const t = useTranslations('ordersPage.productsSection');
    const { isMobile } = useScreenSize({ mobile: 768 });

    return (
        <>
            {/* Category Title */}
            {hasFavorites ? (
                <h1 className="text-xl md:text-2xl font-bold text-light-brown flex items-center mb-4 md:mb-6">
                    <span className="border-l-4 border-light-brown mr-4 h-5 md:h-6"></span>
                    {t('yourFavorites')}
                </h1>
            ) : (
                <h1 className="text-xl md:text-2xl font-bold text-light-brown flex items-center mb-4 md:mb-6">
                    <span className="border-l-4 border-light-brown mr-4 h-5 md:h-6"></span>
                    {t('recommendedForYou')}
                </h1>
            )}

            {/* Products Grid */}
            {products && products.length > 0 ? (
                <div className="flex flex-col gap-4 md:gap-6">
                    {products.map((product) =>
                        isMobile ? (
                            <MobileProductCard
                                key={product.id}
                                product={product}
                                handleSelectProduct={handleSelectProduct}
                            />
                        ) : (
                            <ProductCard
                                key={product.id}
                                product={product}
                                handleSelectProduct={handleSelectProduct}
                            />
                        )
                    )}
                </div>
            ) : (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                            />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {t('noProductsFound')}
                    </h3>
                </div>
            )}
        </>
    );
}
