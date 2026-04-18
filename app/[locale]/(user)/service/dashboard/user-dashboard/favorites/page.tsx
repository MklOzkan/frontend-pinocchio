'use client';

import ProductsSection from '@/component/favorites-component/ProductsSection';
import AddProductCard from '@/component/order-components/AddProductCard';
import Loading from '@/component/ui/loading';
import { productsService } from '@/services/productsService';
import { ProductResponseForUser } from '@/types/product-types';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import React, { useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function FavoritesPage() {
    const locale = useLocale();
    const { data: session, status } = useRequireAuth();
    const userId =
        session?.customerId ?? session?.user?.customerId ?? undefined;
    const [isAddCardOpen, setIsAddCardOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<ProductResponseForUser | null>(null);

    // Fetch all favorite products
    const {
        data: fetchedData,
        isLoading: isLoadingProducts,
        isError: isErrorProducts
    } = useQuery<
        { hasFavorites: boolean; products: ProductResponseForUser[] },
        Error
    >({
        queryKey: ['favorites', locale, userId],
        queryFn: () =>
            productsService.getFavorites({ userId: Number(userId), locale }),
        enabled: status === 'authenticated' && !!userId
    });

    const handleSelectProduct = (product: ProductResponseForUser) => {
        setSelectedProduct(product);
        setIsAddCardOpen(true);
    };

    const onToggleAddCard = () => {
        setIsAddCardOpen(!isAddCardOpen);
    };

    if (isLoadingProducts) {
        return <Loading />;
    }

    if (status !== 'authenticated') {
        return null;
    }

    if (isErrorProducts) {
        return (
            <div className="p-4">
                There is an error occurred while loading products.
            </div>
        );
    }

    return (
        <>
            {selectedProduct && (
                <AddProductCard
                    isOpen={isAddCardOpen}
                    onToggleSidebar={onToggleAddCard}
                    product={selectedProduct}
                />
            )}
            <div className="container mx-auto px-4 py-8 pb-16 space-y-12">
                <ProductsSection
                    hasFavorites={fetchedData?.hasFavorites || false}
                    products={fetchedData?.products || []}
                    handleSelectProduct={handleSelectProduct}
                />
            </div>
        </>
    );
}
