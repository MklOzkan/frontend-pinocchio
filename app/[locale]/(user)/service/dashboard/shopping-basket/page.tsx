'use client';

import { basketService } from '@/services/basketService';
import { BasketResponseDto } from '@/types/basket-types';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useLocale } from 'next-intl';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function ShoppingBasket() {
    const locale = useLocale();
    const { data: session, status } = useRequireAuth();
    const userId = Number(session?.customerId ?? 0);

    const {
        data: basketItems,
        isLoading: isItemsLoading,
        isError: isErrorBasketItems
    } = useQuery<BasketResponseDto[], Error>({
        queryKey: ['basketItems', userId, locale],
        queryFn: () => basketService.fetchAllBaskets(userId!, locale),
        enabled: status === 'authenticated' && !!userId
    });

    if (status !== 'authenticated') {
        return null;
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Shopping Basket</h1>
            {isItemsLoading && (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-light-brown" />
                </div>
            )}
            {isErrorBasketItems && (
                <div className="flex items-center justify-center py-12">
                    <div className="text-center p-6 bg-red-50 border border-red-200 rounded-xl max-w-md">
                        <p className="text-red-700 font-medium mb-1">
                            Error loading baskets
                        </p>
                        <p className="text-red-600 text-sm">
                            Please try again later.
                        </p>
                    </div>
                </div>
            )}
            {basketItems && basketItems.length === 0 && (
                <p>No items in your basket.</p>
            )}
            {basketItems && basketItems.length > 0 && (
                <div className="space-y-4 bg-white p-4 rounded-lg shadow-md">
                    {basketItems.map((basket) => (
                        <div key={basket.id} className="border p-4 rounded-lg">
                            <h2 className="text-xl font-semibold mb-2">
                                {basket.product.name}
                            </h2>
                            <p className="text-black mb-1">
                                Quantity: {basket.quantity}
                            </p>
                            <p className="text-black mb-1">
                                Price: ${basket.product.price.toFixed(2)}
                            </p>
                            <div className="flex mt-2 w-full gap-4 flex-wrap">
                                <p>Materials:</p>
                                {basket?.materials?.map((material) => (
                                    <p
                                        key={material.id}
                                        className="text-gray-600"
                                    >
                                        - {material.name}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
