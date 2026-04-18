'use client';

import { createContext, useContext } from 'react';
import { Category } from '@/types/category-product-types';

interface OrdersContextType {
    selectedCategory: string | null;
    setSelectedCategory: (categoryId: string | null) => void;
    categories: Category[];
    visibleCategory: string | null;
    setVisibleCategory: (categoryId: string | null) => void;
    scrollToCategory: (categoryId: string) => void;
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export function useOrdersContext(): OrdersContextType {
    const context = useContext(OrdersContext);
    if (context === undefined) {
        throw new Error('useOrdersContext must be used within OrdersProvider');
    }
    return context;
}

export { OrdersContext };
export type { OrdersContextType };
