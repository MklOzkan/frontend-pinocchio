'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import OrderHeader from '@/component/order-components/layout-components/OrderHeader';
import Cart from '@/component/order-components/Cart';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@/types/category-product-types';
import { categoriesService } from '@/services/categoriesService';
import { useLocale } from 'next-intl';
import { OrdersContext, OrdersContextType } from '@/contexts/OrdersContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import MobileCart from '@/component/order-components/mobil/MobileChart';
import { useMobileCart } from '@/contexts/MobileCartContext';
import { useLoading } from '@/contexts/LoadingContext';
import SidebarCategoryList from '@/component/order-components/layout-components/SidebarCategoryList';
import Loading from '@/component/ui/loading';
import { CampaignProvider, useCampaignContext } from '@/contexts/CampaignContext';
import BundleCustomizeModal from '@/component/order-components/BundleCustomizeModal';

// Renders inside CampaignProvider to access bundle customization state
function BundleCustomizeModalRenderer() {
    const { bundleToCustomize, closeBundleModal, confirmBundleAdd, isAddingToBasket } = useCampaignContext();
    if (!bundleToCustomize) return null;
    return (
        <BundleCustomizeModal
            campaign={bundleToCustomize}
            isOpen={!!bundleToCustomize}
            onClose={closeBundleModal}
            onConfirm={confirmBundleAdd}
            isAdding={isAddingToBasket}
        />
    );
}

// Mobile Orders Layout Component
function MobileOrdersLayout({
    fetchedCategories,
    selectedCategory,
    setSelectedCategory,
    toggleUserMenu,
    children
}: {
    fetchedCategories: Category[];
    selectedCategory: string | null;
    setSelectedCategory: (category: string | null) => void;
    toggleUserMenu: () => void;
    children: React.ReactNode;
}) {
    const { isMobileCartOpen, closeMobileCart } = useMobileCart();

    return (
        <div className="flex flex-col min-h-[100dvh] bg-white">

            <OrderHeader
                categories={fetchedCategories ?? []}
                selectedCategory={selectedCategory || undefined}
                onCategorySelect={setSelectedCategory}
                toggleUserMenu={toggleUserMenu}
            />
            {/* Main Content - Add top padding when header is shown to account for fixed header (main header + search + orders header) */}
            <div className={`flex-1 w-full`}>{children}</div>
            {/* Fixed Cart Sidebar */}
            <MobileCart isOpen={isMobileCartOpen} onClose={closeMobileCart} />
        </div>
    );
}

export default function OrdersLayoutClient({
    children
}: {
    children: React.ReactNode;
}) {
    const locale = useLocale();
    const [selectedCategory, setSelectedCategory] = useState<string | null>(
        null
    );
    const [visibleCategory, setVisibleCategory] = useState<string | null>(null);
    const { isMobile, width } = useScreenSize({ mobile: 1024 });
    const { setGlobalLoading } = useLoading();
    const [isSidebarCategoriesOpen, setIsSidebarCategoriesOpen] = useState(false);
    const isScrollingRef = useRef(false);

    // WebSocket 'menu-updated' event triggers cache invalidation
    const { data: fetchedCategories, isLoading } = useQuery<Category[], Error>({
        queryKey: ['categories', locale],
        queryFn: () => categoriesService.getCategories({ locale }),
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    // Use global loading instead of local loading
    useEffect(() => {
        setGlobalLoading(isLoading);
    }, [isLoading, setGlobalLoading]);

    // Set default category when categories are loaded
    useEffect(() => {
        if (
            fetchedCategories &&
            fetchedCategories.length > 0 &&
            !selectedCategory
        ) {
            // Find default category or use first one
            const defaultCategory = fetchedCategories.find(
                (cat: Category) => cat.isDefault
            );
            const categoryToSelect = defaultCategory || fetchedCategories[0];
            const categoryId = String(categoryToSelect.id);
            setSelectedCategory(categoryId);
            // Also set as visible category initially
            if (!visibleCategory) {
                setVisibleCategory(categoryId);
            }
        }
    }, [fetchedCategories, selectedCategory, visibleCategory]);

    const toggleUserMenu = () => {
        setIsSidebarCategoriesOpen(!isSidebarCategoriesOpen);
    }

    // Scroll to category section
    const scrollToCategory = useCallback((categoryId: string) => {
        const element = document.getElementById(`category-section-${categoryId}`);
        if (element) {
            isScrollingRef.current = true;
            // Immediately update visible category when clicking
            setVisibleCategory(categoryId);

            const headerOffset = isMobile ? 140 : 160;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            // Reset scrolling flag after animation completes
            setTimeout(() => {
                isScrollingRef.current = false;
            }, 1000);
        }
    }, [isMobile]);

    // Handle visible category change from intersection observer
    const handleSetVisibleCategory = useCallback((categoryId: string | null) => {
        if (!isScrollingRef.current) {
            setVisibleCategory(categoryId);
        }
    }, []);

    const contextValue: OrdersContextType = {
        selectedCategory,
        setSelectedCategory,
        categories: fetchedCategories ?? [],
        visibleCategory,
        setVisibleCategory: handleSetVisibleCategory,
        scrollToCategory
    };

    if (width === 0) {
        return ( <Loading /> );
    }


    // No need for local loading screen anymore - global provider handles it
    return (
        <main className="flex flex-col min-h-[100dvh] bg-white">
            <CampaignProvider>
            <OrdersContext.Provider value={contextValue}>
                <SidebarCategoryList
                    isOpen={isSidebarCategoriesOpen}
                    categories={fetchedCategories ?? []}
                    selectedCategory={selectedCategory || undefined}
                    onCategorySelect={setSelectedCategory}
                    toggleUserMenu={toggleUserMenu}
                />
                {isMobile ? (
                    <MobileOrdersLayout
                        fetchedCategories={fetchedCategories ?? []}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        toggleUserMenu={toggleUserMenu}
                    >
                        {children}
                    </MobileOrdersLayout>
                ) : (
                    <div className="flex flex-col min-h-[100dvh] bg-white justify-center items-center w-full">

                        <OrderHeader
                            categories={fetchedCategories ?? []}
                            selectedCategory={ selectedCategory || undefined }
                            onCategorySelect={setSelectedCategory}
                            toggleUserMenu={toggleUserMenu}
                        />
                        <Cart />
                        {/* Main Content */}
                        <div className="flex-1 w-full pr-80 sm:pr-90 md:pr-100 max-w-[1500px]">
                            {children}
                        </div>
                    </div>
                )}
            </OrdersContext.Provider>
            <BundleCustomizeModalRenderer />
            </CampaignProvider>
        </main>
    );
}
