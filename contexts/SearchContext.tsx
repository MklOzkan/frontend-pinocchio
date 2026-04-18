import React, { createContext, useContext, useState, ReactNode, useEffect, useRef, useMemo } from 'react';
import { SearchContextType, SearchResponse, ProductResponseForUser } from '@/types/product-types';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { usePathname } from 'next/navigation';
import { productsService } from '@/services/productsService';


const SearchContext = createContext<SearchContextType | undefined>(undefined);

interface SearchProviderProps {
    children: ReactNode;
}

/**
 * Normalizes a string for search comparison by:
 * - Converting to lowercase
 * - Removing diacritics (accents)
 * - Trimming whitespace
 */
function normalizeForSearch(str: string): string {
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

export function SearchProvider({ children }: SearchProviderProps) {
    const locale = useLocale();
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [minPrice, setMinPrice] = useState<number | null>(null);
    const [maxPrice, setMaxPrice] = useState<number | null>(null);
    const [includeDescription, setIncludeDescription] = useState<boolean>(false);
    const router = useRouter();
    const pathname = usePathname();
    const prevPathnameRef = useRef('');

    // Subscribe to the products cache - this will re-render when cache updates
    // Using the same queryKey as orders page ensures we share the same cache
    // WebSocket 'menu-updated' event triggers cache invalidation
    const { data: allProducts } = useQuery<ProductResponseForUser[]>({
        queryKey: ['products', locale],
        queryFn: () => productsService.getProducts({ locale }),
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    useEffect(() => {
        if (searchQuery.trim().length > 0 && pathname.includes('orders') === false && prevPathnameRef.current.includes('orders') === false) {
            prevPathnameRef.current = `${locale}/orders`;
            router.push(`/orders`);
        }
    }, [searchQuery, router, locale, pathname]);

    useEffect(() => {
        // Eğer önceki sayfa orders ise ve yeni sayfa orders değilse, search box'ı temizle
        if (
            prevPathnameRef.current.includes('orders') &&
            !pathname.includes('orders')
        ) {
            clearSearchBox();
        }
        prevPathnameRef.current = pathname;
    }, [pathname]);

    // Filter products from cache instead of making separate API call
    const searchResponse: SearchResponse = useMemo(() => {
        const hasSearchCriteria = searchQuery.trim().length > 0 || minPrice !== null || maxPrice !== null;

        if (!hasSearchCriteria) {
            return { products: [], isLoading: false, isLoadingError: false };
        }

        if (!allProducts) {
            return { products: [], isLoading: false, isLoadingError: false };
        }

        const normalizedQuery = normalizeForSearch(searchQuery);

        const filteredProducts = allProducts.filter((product) => {
            // Text search filter - searches in name, description, and defaultMaterials
            if (normalizedQuery.length > 0) {
                // Check product name
                const normalizedName = normalizeForSearch(product.name);
                const nameMatches = normalizedName.includes(normalizedQuery);

                // Check description
                let descriptionMatches = false;
                if (product.description) {
                    const normalizedDescription = normalizeForSearch(product.description);
                    descriptionMatches = normalizedDescription.includes(normalizedQuery);
                }

                // Check defaultMaterials names
                let materialsMatch = false;
                if (product.defaultMaterials && product.defaultMaterials.length > 0) {
                    materialsMatch = product.defaultMaterials.some((material) => {
                        const normalizedMaterialName = normalizeForSearch(material.name);
                        return normalizedMaterialName.includes(normalizedQuery);
                    });
                }

                if (!nameMatches && !descriptionMatches && !materialsMatch) {
                    return false;
                }
            }

            // Price filters - use discountedPrice if available, otherwise use price
            const effectivePrice = product.discountedPrice > 0 ? product.discountedPrice : product.price;

            if (minPrice !== null && effectivePrice < minPrice) {
                return false;
            }

            if (maxPrice !== null && effectivePrice > maxPrice) {
                return false;
            }

            return true;
        });

        return { products: filteredProducts, isLoading: false, isLoadingError: false };
    }, [searchQuery, minPrice, maxPrice, includeDescription, allProducts]);

    const updateSearchQuery = (query: string) => {
        setSearchQuery(query);
    };

    const updateMinPrice = (price: number | null) => {
        setMinPrice(price);
    };

    const updateMaxPrice = (price: number | null) => {
        setMaxPrice(price);
    };

    const updateIncludeDescription = (include: boolean) => {
        setIncludeDescription(include);
    };

    const clearSearchBox = () => {
        setSearchQuery('');
        setMinPrice(null);
        setMaxPrice(null);
        setIncludeDescription(false);
    };

    const value = {
        searchQuery,
        minPrice,
        maxPrice,
        includeDescription,
        updateSearchQuery,
        updateMinPrice,
        updateMaxPrice,
        updateIncludeDescription,
        clearSearchBox,
        searchResponse,
        isLoading: false,
        isLoadingError: false
    };

    return (
        <SearchContext.Provider value={value}>
            {children}
        </SearchContext.Provider>
    );
}

export function useSearch(): SearchContextType {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return context;
}
