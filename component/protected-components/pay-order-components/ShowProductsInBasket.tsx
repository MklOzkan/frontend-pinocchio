import { CartStateResponse } from '@/types/cart-types';
import { GroupedBasketResponse } from '@/types/basket-types';
import React, { useMemo } from 'react';
import { IoCloseCircleOutline } from 'react-icons/io5';

interface ShowProductsInBasketProps {
    isOpen: boolean;
    onToggleBasketItems: (e: React.MouseEvent) => void;
    cartResponse: CartStateResponse | null;
    groupedBasket?: GroupedBasketResponse | null;
}

export default function ShowProductsInBasket({
    isOpen,
    onToggleBasketItems,
    cartResponse,
    groupedBasket
}: ShowProductsInBasketProps) {
    const handleBackdropClick = (e: React.MouseEvent) => {
        onToggleBasketItems(e);
    };
    // Drag to scroll functionality
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = React.useState(false);
    const [startY, setStartY] = React.useState(0);
    const [scrollTop, setScrollTop] = React.useState(0);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!scrollContainerRef.current) return;
        setIsDragging(true);
        setStartY(e.pageY - scrollContainerRef.current.offsetTop);
        setScrollTop(scrollContainerRef.current.scrollTop);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.style.cursor = 'grabbing';
            scrollContainerRef.current.style.userSelect = 'none';
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !scrollContainerRef.current) return;
        e.preventDefault();
        const y = e.pageY - scrollContainerRef.current.offsetTop;
        const walk = (y - startY) * 2; // Scroll speed multiplier
        scrollContainerRef.current.scrollTop = scrollTop - walk;
    };

    const handleMouseUpOrLeave = () => {
        setIsDragging(false);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.style.cursor = 'grab';
            scrollContainerRef.current.style.userSelect = 'auto';
        }
    };

    // Set of basket IDs that belong to bundles
    const bundleItemIds = useMemo(() => {
        const ids = new Set<string>();
        if (groupedBasket?.bundleGroups) {
            for (const bundle of groupedBasket.bundleGroups) {
                for (const item of bundle.items) {
                    ids.add(item.id.toString());
                }
            }
        }
        return ids;
    }, [groupedBasket]);

    // Regular items = all items minus bundle items
    const regularItems = useMemo(() => {
        if (!cartResponse?.items) return [];
        if (bundleItemIds.size === 0) return cartResponse.items;
        return cartResponse.items.filter(item => !bundleItemIds.has(item.id.toString()));
    }, [cartResponse?.items, bundleItemIds]);

    const hasItems = (cartResponse?.items && cartResponse.items.length > 0) ||
        (groupedBasket?.bundleGroups && groupedBasket.bundleGroups.length > 0);

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/80 z-50 transition-opacity duration-1200 transition-transform ease-in-out"
                    onClick={handleBackdropClick}
                />
            )}
            <aside
                className={`fixed top-0 right-0 w-full sm:w-120 h-full bg-white transform ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                } transition-transform duration-1200 ease-in-out z-50 shadow-lg`}
            >
                <div className="h-[100dvh] bg-white z-60  duration-800 ease-in-out flex flex-col">
                    {/* Fixed Header */}
                    <div className="flex-shrink-0 flex justify-between items-center px-4 py-3 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800 p-2">
                            Deine Artikel
                        </h2>
                        <button
                            onClick={handleBackdropClick}
                            aria-label="Schließen"
                            className="w-8 h-8 hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
                        >
                            <IoCloseCircleOutline
                                size={28}
                                className="text-gray-600"
                            />
                        </button>
                    </div>

                    {/* Scrollable Content with Custom Scrollbar */}
                    <div
                        className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4"
                        ref={scrollContainerRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUpOrLeave}
                        onMouseLeave={handleMouseUpOrLeave}
                    >
                        <div className="space-y-4">
                            {hasItems ? (
                                <>
                                    {/* Bundle Groups */}
                                    {groupedBasket?.bundleGroups?.map((bundle) => (
                                        <div
                                            key={bundle.bundleGroupId}
                                            className="py-3 border-b border-gray-100 last:border-b-0"
                                        >
                                            {/* Bundle Header */}
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex-1 pr-4">
                                                    <p className="font-semibold text-gray-900 mb-1">
                                                        {bundle.campaignTitle}
                                                    </p>
                                                    <p className="text-sm text-gray-600 mb-1">
                                                        Menge: {bundle.quantity}
                                                    </p>
                                                </div>
                                                <div className="flex-shrink-0 text-right">
                                                    <p className="font-semibold text-gray-900 whitespace-nowrap">
                                                        {bundle.lineTotal.toFixed(2)} CHF
                                                    </p>
                                                    <p className="text-xs text-gray-400 line-through whitespace-nowrap">
                                                        {((bundle.originalTotal + bundle.materialsTotal) * bundle.quantity).toFixed(2)} CHF
                                                    </p>
                                                </div>
                                            </div>
                                            {/* Bundle Products (indented) */}
                                            <div className="pl-4 space-y-1">
                                                {bundle.items.map((item) => (
                                                    <div key={item.id} className="text-xs text-gray-500">
                                                        <span>{item.product.name}</span>
                                                        {item.materials && item.materials.length > 0 && (
                                                            <span className="ml-1">
                                                                + {item.materials.map((m) => m.name).join(', ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}

                                    {/* Regular Items */}
                                    {regularItems.map((item, index) => (
                                        <div
                                            key={item.id || index}
                                            className="flex justify-between items-start py-3 border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="flex-1 pr-4">
                                                <p className="font-semibold text-gray-900 mb-1">
                                                    {item.name}
                                                </p>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    Menge: {item.quantity}
                                                </p>
                                                {item.note && (
                                                    <p className="text-xs text-gray-500 mb-1 bg-yellow-50 px-2 py-1 rounded">
                                                        {item.note}
                                                    </p>
                                                )}
                                                {item.materials &&
                                                    item.materials.length > 0 && (
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {item.materials
                                                                .map(
                                                                    (mat) =>
                                                                        mat.name
                                                                )
                                                                .join(', ')}
                                                        </p>
                                                    )}
                                            </div>
                                            <div className="flex-shrink-0">
                                                <p className="font-semibold text-gray-900 whitespace-nowrap">
                                                    {item.price.toFixed(2)} CHF
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </>
                            ) : (
                                <div className="text-center py-12 text-gray-400">
                                    <p className="mt-2">
                                        Keine Artikel im Warenkorb
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Fixed Footer */}
                    <div className="flex-shrink-0 bottom-0 flex justify-center items-center pt-10">
                        <button
                            onClick={handleBackdropClick}
                            className="w-full  bg-light-brown text-white font-medium py-3 rounded-t-3xl hover:bg-light-brown-hover active:scale-95 transition-all duration-200 shadow-md"
                        >
                            Zur Kasse gehen
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
