import { Product } from "./category-product-types";

export interface ProductResponseForUser {
    id: number;
    name: string;
    description: string;
    price: number;
    discountedPrice: number;
    image?: string;
    isActive: boolean;
    rating: number;
    preparationTime?: string;
    deliveryTime?: string;
    defaultMaterials: MaterialResponseForUser[];
    category: CategoryResponseForUser;
    allergens: AllergenResponseForUser[];
}
export interface MaterialResponseForUser {
    id: number;
    name: string;
    currentPrice: number;
}

export interface MaterialCategoryResponseForUser {
    id: number;
    name: string;
}

export interface AllergenResponseForUser {
    id: number;
    name: string;
    description?: string;
}

export interface CategoryResponseForUser {
    id: number;
    name: string;
    slug: string;
    availableMaterials: MaterialResponseForUser[];
}

export interface SearchProductDto {
    query?: string;
    minPrice?: number;
    maxPrice?: number;
    includeDescription?: boolean;
}

export interface SearchResponse {
    products: ProductResponseForUser[] | [];
    isLoading: boolean;
    isLoadingError: boolean;
}

export interface SearchContextType {
    searchResponse: SearchResponse;
    searchQuery: string;
    minPrice: number | null;
    maxPrice: number | null;
    includeDescription: boolean;
    updateSearchQuery: (query: string) => void;
    updateMinPrice: (price: number | null) => void;
    updateMaxPrice: (price: number | null) => void;
    updateIncludeDescription: (include: boolean) => void;
    clearSearchBox: () => void;
}
