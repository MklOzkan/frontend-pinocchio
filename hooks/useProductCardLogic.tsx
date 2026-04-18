import { useEffect, useState, useMemo, useCallback } from 'react';
import { ProductResponseForUser } from '@/types/category-product-types';
import { toast } from 'sonner';
import { useFavorites } from '@/hooks/useFavorites';
import { useTranslations } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

interface UseProductCardLogicProps {
    product: ProductResponseForUser;
    handleSelectProduct: (product: ProductResponseForUser) => void;
}

export function useProductCardLogic({
    product,
    handleSelectProduct
}: UseProductCardLogicProps) {
    const { customerId } = useAppAuth();
    const t = useTranslations('productCard');
    const userId = customerId ?? null;
    const [favoritesList, setFavoritesList] = useState<number[]>([]);
    const { favorites, toggleFavorite } = useFavorites(userId);
    const [isAllergenesOpen, setIsAllergenesOpen] = useState(false);

    const favoritesListMemo = useMemo(() => {
        return favorites ? favorites.map((f) => Number(f.productId)) : [];
    }, [favorites]);

    useEffect(() => {
        setFavoritesList(favoritesListMemo);
    }, [favoritesListMemo]);

    const handleAddToCart = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation();
            handleSelectProduct(product);
        },
        [handleSelectProduct, product]
    );

    const formatPrice = useCallback((price: number) => {
        return `CHF ${price}`;
    }, []);

    const onToggleFavorite = useCallback(
        (e: React.MouseEvent) => {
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
        },
        [userId, toggleFavorite, product.id, t]
    );

    const openAllergenInfo = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setIsAllergenesOpen(true);
    }, []);

    const closeAllergenInfo = useCallback(() => {
        setIsAllergenesOpen(false);
    }, []);

    const isFavorited = favoritesList.includes(product.id);

    return {
        isFavorited,
        isAllergenesOpen,
        handleAddToCart,
        formatPrice,
        onToggleFavorite,
        openAllergenInfo,
        closeAllergenInfo,
        t
    };
}
