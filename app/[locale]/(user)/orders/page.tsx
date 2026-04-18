'use client';

import React, {
    useEffect,
    useMemo,
    useState,
    useRef,
    useCallback
} from 'react';
import { IoArrowUp } from 'react-icons/io5';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { useCart } from '@/contexts/CartContext';
import { useMobileCart } from '@/contexts/MobileCartContext';
import { ProductResponseForUser } from '@/types/category-product-types';
import { productsService } from '@/services/productsService';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useOrdersContext } from '@/contexts/OrdersContext';
import HighLightsSection from '@/component/order-components/HighLightsSection';
import ProductsSection from '@/component/order-components/ProductsSection';
import AddProductCard from '@/component/order-components/AddProductCard';
import { useSearch } from '@/contexts/SearchContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useCampaignContext } from '@/contexts/CampaignContext';
import CampaignPopup from '@/component/order-components/CampaignPopup';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function OrdersPage() {
    const { accessToken, customerId, isAuthenticated, status } = useAppAuth();
    const userId = customerId ?? undefined;
    const locale = useLocale();
    const { categories, setVisibleCategory } = useOrdersContext();
    const [isAddCardOpen, setIsAddCardOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] =
        useState<ProductResponseForUser | null>(null);
    const { searchResponse, searchQuery, maxPrice, minPrice } = useSearch();
    const { products: searchedProducts } = searchResponse;
    const observerRef = useRef<IntersectionObserver | null>(null);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const { isMobile } = useScreenSize({ mobile: 1024 });
    const { campaigns, addCampaignToBasket, isAddingToBasket } =
        useCampaignContext();
    const [isCampaignPopupOpen, setIsCampaignPopupOpen] = useState(false);
    const hasShownPopupRef = useRef(false);
    const { cart, cartResponse } = useCart();
    const { toggleMobileCart } = useMobileCart();
    const isAuthLoading = status === 'loading';

    // Calculate cart items count
    const cartItemsCount =
        isAuthenticated && accessToken
            ? cartResponse?.itemCount ||
              cartResponse?.items?.reduce(
                  (total, item) => total + item.quantity,
                  0
              ) ||
              0
            : cart?.itemCount ||
              cart?.items?.reduce((total, item) => total + item.quantity, 0) ||
              0;

    // Show campaign popup once when campaigns are first loaded
    useEffect(() => {
        if (!hasShownPopupRef.current && campaigns && campaigns.length > 0) {
            hasShownPopupRef.current = true;
            setIsCampaignPopupOpen(true);
        }
    }, [campaigns]);

    // Scroll to top button visibility
    useEffect(() => {
        const handleScroll = () => {
            // Show button when scrolled more than 300px
            setShowScrollTop(window.scrollY > 300);
        };

        window.addEventListener('scroll', handleScroll);
        // Check initial scroll position
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Set up intersection observer
    useEffect(() => {
        const observerOptions = {
            root: null,
            rootMargin: '-100px 0px -60% 0px',
            threshold: 0
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            // Find all currently intersecting entries
            const visibleEntries = entries.filter(
                (entry) => entry.isIntersecting
            );

            if (visibleEntries.length > 0) {
                // Get the topmost visible category (smallest top value)
                const topmostEntry = visibleEntries.reduce((prev, curr) => {
                    return prev.boundingClientRect.top <
                        curr.boundingClientRect.top
                        ? prev
                        : curr;
                });
                const categoryId =
                    topmostEntry.target.getAttribute('data-category-id');
                if (categoryId) {
                    setVisibleCategory(categoryId);
                }
            }
        };

        observerRef.current = new IntersectionObserver(
            observerCallback,
            observerOptions
        );

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [setVisibleCategory]);

    // Callback ref to observe elements when they mount
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const setCategoryRef = useCallback(
        (categoryId: string) => (element: HTMLDivElement | null) => {
            if (element && observerRef.current) {
                observerRef.current.observe(element);
            }
        },
        []
    );

    const onToggleAddCard = () => {
        setIsAddCardOpen(!isAddCardOpen);
    };

    // Fetch products for highlight section (when not authenticated)
    // WebSocket 'menu-updated' event triggers cache invalidation
    const {
        data: prioritizedProducts,
        isLoading: isLoadingPrioritizedProducts
    } = useQuery<ProductResponseForUser[], Error>({
        queryKey: ['prioritizedProducts', locale],
        queryFn: () =>
            productsService.getPrioritizedProducts({
                locale
            }),
        enabled: !isAuthLoading && !isAuthenticated,
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    // Fetch all favorite products (when authenticated)
    // No caching - favorites can change anytime
    const { data: fetchedData } = useQuery<
        { hasFavorites: boolean; products: ProductResponseForUser[] },
        Error
    >({
        queryKey: ['favorite_products', locale, userId],
        queryFn: () =>
            productsService.getFavorites({
                userId: Number(userId),
                locale
            }),
        enabled: isAuthenticated && !!userId
    });

    // Fetch all products and filter by category on client side
    // WebSocket 'menu-updated' event triggers cache invalidation
    // Uses same cache as SearchContext to avoid duplicate API calls
    const {
        data: allProducts,
        isLoading: isLoadingProducts,
        isError: isErrorProducts
    } = useQuery<ProductResponseForUser[], Error>({
        queryKey: ['products', locale],
        queryFn: () => productsService.getProducts({ locale }),
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    // Check if search mode is active
    const isSearchMode =
        searchQuery.trim().length > 0 || minPrice !== null || maxPrice !== null;

    // Filter products by search or get all products
    const fetchedProducts = useMemo(() => {
        if (isSearchMode) {
            return searchedProducts || [];
        } else {
            return allProducts || [];
        }
    }, [allProducts, isSearchMode, searchedProducts]);

    // Group products by category (maintaining category order from backend)
    const productsByCategory = useMemo(() => {
        if (isSearchMode || !allProducts || !categories.length) return null;

        const grouped = new Map<string, ProductResponseForUser[]>();

        // Initialize with category order from backend
        categories.forEach((cat) => {
            grouped.set(String(cat.id), []);
        });

        // Group products by their category
        allProducts.forEach((product) => {
            const categoryId = String(product.category?.id);
            if (grouped.has(categoryId)) {
                grouped.get(categoryId)!.push(product);
            }
        });

        return grouped;
    }, [allProducts, categories, isSearchMode]);

    const handleSelectProduct = (product: ProductResponseForUser) => {
        setSelectedProduct(product);
        setIsAddCardOpen(true);
    };

    // Determine which products to show in highlights
    // When authenticated: use fetchedData.products (either favorites or prioritized from backend)
    // When not authenticated: use prioritizedProducts
    const highlightProducts = useMemo(() => {
        if (isAuthenticated && fetchedData) {
            return fetchedData.products || [];
        }
        return prioritizedProducts || [];
    }, [fetchedData, isAuthenticated, prioritizedProducts]);

    const showHighlights =
        searchQuery.trim().length === 0 &&
        minPrice === null &&
        maxPrice === null;

    if (isErrorProducts) {
        return (
            <div className="mx-auto px-4 py-8">
                <div className="text-center">
                    <p className="text-red-500">
                        Error loading products. Please try again.
                    </p>
                </div>
            </div>
        );
    }

    if (isLoadingProducts || isLoadingPrioritizedProducts) {
        return null;
    }

    return (
        <>
            {/* Campaign Popup */}
            {isCampaignPopupOpen && campaigns.length > 0 && (
                <CampaignPopup
                    campaigns={campaigns}
                    onClose={() => setIsCampaignPopupOpen(false)}
                    onAddToCart={addCampaignToBasket}
                    isAddingToBasket={isAddingToBasket}
                />
            )}

            {/* Floating Cart Button - Mobile only, visible when header is scrolled away */}
            {isMobile && cartItemsCount > 0 && (
                <button
                    type="button"
                    onClick={toggleMobileCart}
                    className={`fixed bottom-20 right-6 z-50 w-12 h-12 bg-light-brown text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:bg-golden-brown active:scale-95 ${
                        showScrollTop
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-4 pointer-events-none'
                    }`}
                    aria-label="Open cart"
                >
                    <HiOutlineShoppingBag className="w-6 h-6" />
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold leading-none text-red-100 bg-red-600 rounded-full">
                        {cartItemsCount}
                    </span>
                </button>
            )}

            {/* Scroll to Top Button - Position adjusted for desktop (Cart sidebar) */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-6 z-50 w-12 h-12 bg-light-brown text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:bg-golden-brown active:scale-95 ${
                    isMobile ? 'right-6' : 'right-[410px]'
                } ${
                    showScrollTop
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
                aria-label="Scroll to top"
            >
                <IoArrowUp className="w-6 h-6" />
            </button>

            {/* Add Product Modal */}
            {selectedProduct && (
                <AddProductCard
                    isOpen={isAddCardOpen}
                    onToggleSidebar={onToggleAddCard}
                    product={selectedProduct}
                />
            )}

            {/* Main Content */}
            <div className="w-full mx-auto px-4 md:py-8 pb-16 space-y-5 md:space-y-12 md:px-4">
                {/* Highlights Section */}
                {showHighlights && (
                    <HighLightsSection
                        hasFavorites={fetchedData?.hasFavorites || false}
                        products={highlightProducts}
                        handleSelectProduct={handleSelectProduct}
                        campaigns={campaigns}
                    />
                )}

                {/* Products Section - Grouped by Category or Search Results */}
                {isSearchMode ? (
                    <ProductsSection
                        products={fetchedProducts}
                        isSearchMode={true}
                        handleSelectProduct={handleSelectProduct}
                    />
                ) : (
                    // Render all categories with their products
                    categories.map((category) => {
                        const categoryProducts =
                            productsByCategory?.get(String(category.id)) || [];
                        if (categoryProducts.length === 0) return null;

                        return (
                            <div
                                key={category.id}
                                id={`category-section-${category.id}`}
                                data-category-id={String(category.id)}
                                ref={setCategoryRef(String(category.id))}
                            >
                                <ProductsSection
                                    products={categoryProducts}
                                    selectedCategoryData={category}
                                    handleSelectProduct={handleSelectProduct}
                                />
                            </div>
                        );
                    })
                )}
            </div>
        </>
    );
}
