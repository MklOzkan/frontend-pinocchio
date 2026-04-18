'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useCart } from '@/contexts/CartContext';
import {
    CartItem,
    CartState,
    CartStateResponse,
    CartItemResponse
} from '@/types/cart-types';
import { GroupedBasketResponse } from '@/types/basket-types';
import { MdOutlineDeliveryDining } from 'react-icons/md';
import { BsBasket3 } from 'react-icons/bs';
import { GoDotFill } from 'react-icons/go';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import { ClosedNotificationType } from '@/types/settings-types';
import { useDeliveryZone } from '@/hooks/useDeliveryZone';
import DeliveryZoneWarning from './DeliveryZoneWarning';
import CartCampaignSlider from './CartCampaignSlider';
import { useCampaignContext } from '@/contexts/CampaignContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function Cart() {
    const [cartToUse, setCartToUse] = useState<
        CartState | CartStateResponse | null
    >(null);
    const router = useRouter();
    const locale = useLocale();
    const {
        cart,
        cartResponse,
        updateQuantity,
        removeFromCart,
        clearCart,
        updateNote
    } = useCart();
    const { closedStatus } = useClosedDate();
    const {
        campaigns = [],
        addCampaignToBasket,
        getCampaignForProduct
    } = useCampaignContext();
    const {
        accessToken,
        customerId,
        hasFreshAccessToken,
        isAuthenticated,
        status
    } = useAppAuth();
    const userId =
        typeof customerId === 'number' ? Number(customerId) : undefined;
    const isLoggedIn =
        isAuthenticated && hasFreshAccessToken && !!accessToken && !!userId;
    const queryClient = useQueryClient();

    // Fetch grouped basket for bundle display (only when logged in)
    const { data: groupedBasket } = useQuery<GroupedBasketResponse>({
        queryKey: ['grouped-basket', userId],
        queryFn: () => campaignService.fetchGroupedBasket(userId!),
        enabled: isLoggedIn,
        staleTime: 1000 * 60 * 2
    });

    // Set of basket IDs that belong to bundles (to exclude from individual rendering)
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

    // Local bundle groups (for non-logged-in users) derived from cart items with bundleGroupId
    const localBundleGroups = useMemo(() => {
        if (isLoggedIn) return []; // logged in → use groupedBasket from API
        const groups = new Map<string, CartItem[]>();
        for (const item of cart.items) {
            if (item.campaignId && item.bundleGroupId) {
                if (!groups.has(item.bundleGroupId)) {
                    groups.set(item.bundleGroupId, []);
                }
                groups.get(item.bundleGroupId)!.push(item);
            }
        }
        return Array.from(groups.entries()).map(([groupId, items]) => {
            const campaignId = items[0].campaignId!;
            const campaign = campaigns.find((c) => c.id === campaignId);
            const quantity = items[0].quantity;
            const bundlePrice = campaign?.bundleInfo?.bundlePrice || 0;
            const originalTotal = campaign?.bundleInfo?.originalTotal || 0;
            const materialsTotal = items.reduce(
                (sum, item) =>
                    sum +
                    (item.materials?.reduce((s, m) => s + m.pricePerUnit, 0) ||
                        0),
                0
            );
            const lineTotal = (bundlePrice + materialsTotal) * quantity;
            const savings = (originalTotal - bundlePrice) * quantity;
            return {
                bundleGroupId: groupId,
                campaignId,
                campaignTitle: campaign?.title || 'Bundle',
                bundlePrice,
                originalTotal,
                materialsTotal,
                savings,
                quantity,
                lineTotal,
                items
            };
        });
    }, [campaigns, cart.items, isLoggedIn]);

    // Set of local bundle item IDs
    const localBundleItemIds = useMemo(() => {
        const ids = new Set<string>();
        for (const group of localBundleGroups) {
            for (const item of group.items) {
                ids.add(item.id);
            }
        }
        return ids;
    }, [localBundleGroups]);

    // Regular items = all items minus bundle items (both DB and local)
    const regularItems = useMemo(() => {
        if (!cartToUse?.items) return [];
        return cartToUse.items.filter(
            (item) =>
                !bundleItemIds.has(item.id.toString()) &&
                !localBundleItemIds.has(item.id.toString())
        );
    }, [cartToUse?.items, bundleItemIds, localBundleItemIds]);

    // Bundle quantity change handler
    const handleBundleQuantityChange = async (
        bundleGroupId: string,
        currentQuantity: number,
        delta: number
    ) => {
        const newQuantity = currentQuantity + delta;
        if (isLoggedIn && userId) {
            // Logged in → API
            try {
                if (newQuantity < 1) {
                    await campaignService.removeBundle({
                        bundleGroupId: bundleGroupId,
                        userId
                    });
                } else {
                    await campaignService.updateBundleQuantity({
                        bundleGroupId: bundleGroupId,
                        userId,
                        quantity: newQuantity
                    });
                }
                queryClient.invalidateQueries({ queryKey: ['baskets'] });
                queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });
            } catch (error) {
                console.error('Error updating bundle:', error);
            }
        } else {
            // Not logged in → update via local cart
            const group = localBundleGroups.find(
                (g) => g.bundleGroupId === bundleGroupId
            );
            if (group && group.items.length > 0) {
                if (newQuantity < 1) {
                    removeFromCart(group.items[0].id);
                } else {
                    updateQuantity(group.items[0].id, newQuantity);
                }
            }
        }
    };

    const handleRemoveBundle = async (bundleGroupId: string) => {
        if (isLoggedIn && userId) {
            // Logged in → API
            try {
                await campaignService.removeBundle({
                    bundleGroupId: bundleGroupId,
                    userId
                });
                queryClient.invalidateQueries({ queryKey: ['baskets'] });
                queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });
            } catch (error) {
                console.error('Error removing bundle:', error);
            }
        } else {
            // Not logged in → remove via local cart (remove first item triggers group removal in reducer)
            const group = localBundleGroups.find(
                (g) => g.bundleGroupId === bundleGroupId
            );
            if (group && group.items.length > 0) {
                removeFromCart(group.items[0].id);
            }
        }
    };

    // Helper: get campaign-adjusted prices for a cart item
    // Discount applies ONLY to base product price, NOT to extras
    const getItemPrices = useCallback(
        (item: CartItem | CartItemResponse) => {
            const campaign = getCampaignForProduct(item.productId);
            if (campaign) {
                const materialsPrice =
                    item.materials?.reduce((s, m) => s + m.pricePerUnit, 0) ||
                    0;
                const adjustedBase =
                    Number(campaign.campaignPrice) + materialsPrice;
                return {
                    basePrice: adjustedBase,
                    totalPrice: adjustedBase * item.quantity,
                    hasCampaign: true,
                    originalPrice:
                        Number(campaign.originalPrice) + materialsPrice,
                    campaignPrice: Number(campaign.campaignPrice)
                };
            }
            return {
                basePrice: item.basePrice,
                totalPrice: item.price,
                hasCampaign: false,
                originalPrice: 0,
                campaignPrice: 0
            };
        },
        [getCampaignForProduct]
    );
    const [orderType, setOrderType] = useState<'DELIVERY' | 'PICKUP'>(
        'DELIVERY'
    );
    const [tempNote, setTempNote] = useState({ id: '', text: '' });
    const [isNoteOpen, setIsNoteOpen] = useState({
        id: '',
        isOpen: false
    });
    const t = useTranslations('addToCart');
    const ct = useTranslations('closedNotification');
    const tDays = useTranslations();

    // Delivery zone check - use campaign-adjusted total when available
    const deliveryZoneCheck = useDeliveryZone({
        userId,
        orderType,
        cartTotal: cartToUse?.total || 0,
        isLoggedIn
    });
    // Note: deliveryZoneCheck uses original total for min-order check;
    // campaign price will be validated server-side at order creation

    // Determine if checkout should be disabled
    const isCheckoutDisabled =
        !closedStatus?.canOrder || !deliveryZoneCheck.canCheckout;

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
    useEffect(() => {
        if (status === 'loading') return; // Wait for session to load
        const nextCart: CartState | CartStateResponse = isLoggedIn
            ? (cartResponse as CartStateResponse) || {
                  items: [],
                  total: 0,
                  itemCount: 0
              }
            : (cart as CartState);
        setCartToUse(nextCart);
    }, [cart, cartResponse, isLoggedIn, status]);

    // Compute campaign-adjusted cart total
    // Use grouped basket summary when available (includes bundle pricing),
    // otherwise compute from individual items + local bundles
    const campaignAdjustedTotal = useMemo(() => {
        if (groupedBasket?.summary) {
            return groupedBasket.summary.grandTotal;
        }

        // Local bundle totals
        const bundleTotal = localBundleGroups.reduce(
            (sum, bundle) => sum + bundle.lineTotal,
            0
        );

        // Regular items total (campaign-adjusted)
        const regularTotal = regularItems.reduce((sum, item) => {
            const prices = getItemPrices(item);
            return sum + prices.totalPrice;
        }, 0);

        return bundleTotal + regularTotal;
    }, [regularItems, getItemPrices, groupedBasket, localBundleGroups]);

    const handleQuantityChange = (itemId: string, newQuantity: number) => {
        if (newQuantity < 1) {
            removeFromCart(itemId);
        } else {
            updateQuantity(itemId, newQuantity);
        }
    };

    const handleSaveNote = (itemId: string, noteText: string) => {
        updateNote(itemId, noteText);
        setIsNoteOpen({ id: '', isOpen: false });
        setTempNote({ id: '', text: '' });
    };

    const handleNoteOpen = (itemId: string, itemNote: string) => {
        setTempNote({ id: itemId, text: itemNote });
        setIsNoteOpen({
            id: itemId,
            isOpen: !(isNoteOpen.isOpen && isNoteOpen.id === itemId)
        });
    };

    // Get message based on notification type
    const getMessage = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
                const dayName = closedStatus.reason
                    ? tDays(closedStatus.reason)
                    : '';
                return ct('weeklyClosedMessage', { day: dayName });

            case ClosedNotificationType.SPECIAL_CLOSED:
                return ct('specialClosedMessage', {
                    reason: closedStatus.reason || t('specialEvent')
                });

            case ClosedNotificationType.BREAK_TIME:
                return ct('breakTimeMessage', {
                    time: closedStatus.nextOpenTime || closedStatus.reason || ''
                });

            case ClosedNotificationType.OUTSIDE_HOURS:
                if (closedStatus.canReserve) {
                    return ct('outsideHoursCanReserveMessage', {
                        hours: closedStatus.reason || ''
                    });
                }
                return ct('outsideHoursMessage', {
                    hours: closedStatus.reason || ''
                });

            case ClosedNotificationType.ORDER_CUTOFF:
                return ct('orderCutoffMessage', {
                    time: closedStatus.reason || ''
                });

            default:
                return ct('closedMessage');
        }
    };

    const handleCheckout = () => {
        // Implement checkout logic
        if (status === 'loading') return; // Wait for session to load

        if (!isLoggedIn) {
            router.push(
                `/${locale}/login?redirect=/service/dashboard/pay-order&deliveryType=${orderType}`
            );
        } else {
            router.push(
                `/${locale}/service/dashboard/pay-order?deliveryType=${orderType}`
            );
        }
    };

    if (cartToUse?.items.length === 0) {
        return (
            <>
                <aside className="fixed top-0 right-0 w-80 sm:w-90 md:w-100 h-full bg-white border-l border-gray-200 px-6 py-4 flex flex-col z-20">
                    {closedStatus && !closedStatus.canOrder && (
                        <div className="text-center z-40 bg-red-500 text-white p-1 rounded">
                            {getMessage()}
                        </div>
                    )}
                    <div className="flex justify-center w-full my-16 mx-auto">
                        <h2 className="text-3xl font-semibold text-black">
                            {t('cart')}
                        </h2>
                    </div>

                    <div className="relative mx-auto mb-6 grid w-[90%] grid-cols-2 rounded-3xl border border-gray-600 bg-white p-1">
                        {/* Sliding Background */}
                        <div
                            className={`absolute top-0 left-0 h-[calc(100%)] w-[calc(50%)] rounded-3xl border border-gray-600 bg-light-brown transition-transform duration-300 ease-in-out ${
                                orderType === 'DELIVERY'
                                    ? 'translate-x-0'
                                    : 'translate-x-full'
                            }`}
                        ></div>

                        {/* Delivery Button */}
                        <button
                            onClick={() => setOrderType('DELIVERY')}
                            className={`relative z-10 flex items-center justify-center rounded-3xl gap-2 py-4 text-md font-bold transition-colors duration-300 ${
                                orderType === 'DELIVERY'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <MdOutlineDeliveryDining className="h-7 w-7" />
                            <span>{t('delivery')}</span>
                        </button>

                        {/* Pickup Button */}
                        <button
                            onClick={() => setOrderType('PICKUP')}
                            className={`relative z-10 flex items-center justify-center rounded-3xl gap-2 py-4 text-md font-bold transition-colors duration-300 ${
                                orderType === 'PICKUP'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <BsBasket3 className="h-6 w-6" />
                            <span>{t('pickup')}</span>
                        </button>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <svg
                                className="w-8 h-8 text-gray-800"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0h8.5"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium mb-2 text-gray-900">
                            {t('emptyBasket')}
                        </h3>
                        <p className="text-gray-500">{t('fillBasket')}</p>
                    </div>

                    {/* Campaign Slider */}
                    {campaigns.length > 0 && (
                        <div className="flex-shrink-0 pb-4">
                            <CartCampaignSlider
                                campaigns={campaigns}
                                onAddToCart={addCampaignToBasket}
                            />
                        </div>
                    )}
                </aside>
            </>
        );
    }

    return (
        <>
            <aside className="fixed top-0 right-0 w-80 sm:w-90 md:w-100 h-[calc(100vh)] bg-white z-20 border-l border-gray-200 flex flex-col">
                {/* Fixed Header - Title & Order Type Toggle */}
                <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200">
                    {closedStatus && !closedStatus.canOrder && (
                        <div className="text-center z-40 bg-red-500 text-white p-1 rounded mb-5">
                            {getMessage()}
                        </div>
                    )}
                    {/* Delivery Zone Warning - only show if store is open */}
                    {closedStatus?.canOrder && (
                        <DeliveryZoneWarning
                            zoneCheck={deliveryZoneCheck}
                            className="mb-4"
                        />
                    )}
                    {/* Title */}
                    <div className="flex items-center justify-center mt-3 mb-6">
                        <h2 className="text-md sm:text-lg md:text-xl lg:text-3xl font-semibold text-black">
                            {t('cart')}
                        </h2>
                    </div>

                    {/* Order Type Toggle */}
                    <div className="relative mx-auto grid w-[90%] grid-cols-2 rounded-xl border border-gray-600 bg-white p-1">
                        {/* Sliding Background */}
                        <div
                            className={`absolute top-0 left-0 h-[calc(100%)] w-[calc(50%)] rounded-xl  border border-gray-600 bg-light-brown transition-transform duration-300 ease-in-out ${
                                orderType === 'DELIVERY'
                                    ? 'translate-x-0'
                                    : 'translate-x-full'
                            }`}
                        ></div>

                        {/* Delivery Button */}
                        <button
                            onClick={() => setOrderType('DELIVERY')}
                            className={`relative z-10 flex items-center justify-center rounded-xl xl:rounded-3xl gap-2 py-2 text-md font-bold transition-colors duration-300 ${
                                orderType === 'DELIVERY'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <MdOutlineDeliveryDining className="h-4 w-4 md:h-5 md:w-5 " />
                            <span className="text-xs md:text-sm ">
                                {t('delivery')}
                            </span>
                        </button>

                        {/* Pickup Button */}
                        <button
                            onClick={() => setOrderType('PICKUP')}
                            className={`relative z-10 flex items-center justify-center rounded-xl xl:rounded-3xl gap-2 py-2  text-md font-bold transition-colors duration-300 ${
                                orderType === 'PICKUP'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <BsBasket3 className="h-3 w-3 md:h-4 md:w-4 " />
                            <span className="text-xs md:text-sm ">
                                {t('pickup')}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Scrollable Content Area - Cart Items */}
                <div
                    ref={scrollContainerRef}
                    className="flex-1 overflow-y-auto px-6 py-4 cursor-grab active:cursor-grabbing"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUpOrLeave}
                    onMouseLeave={handleMouseUpOrLeave}
                >
                    <div className="space-y-4">
                        {/* Bundle Groups (DB - logged in) */}
                        {groupedBasket?.bundleGroups?.map((bundle) => (
                            <div
                                key={bundle.bundleGroupId}
                                className="bg-gray-50 rounded-lg p-4 shadow-sm border-l-4 border-light-brown"
                            >
                                {/* Bundle Header */}
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-xs md:text-sm xl:text-lg text-black">
                                            {bundle.campaignTitle}
                                            <span className="font-normal text-xs md:text-sm xl:text-md">
                                                {' '}
                                                <span className="text-gray-400 line-through text-[0.625rem]">
                                                    {'CHF ' +
                                                        (
                                                            (bundle.originalTotal +
                                                                bundle.materialsTotal) *
                                                            bundle.quantity
                                                        ).toFixed(2)}
                                                </span>{' '}
                                                <span className="text-light-brown text-[0.625rem]">
                                                    {'(CHF ' +
                                                        (
                                                            (bundle.bundlePrice +
                                                                bundle.materialsTotal) *
                                                            bundle.quantity
                                                        ).toFixed(2) +
                                                        ')'}
                                                </span>
                                            </span>
                                        </h4>
                                    </div>
                                    <span className="font-semibold text-xs md:text-sm xl:text-md text-gray-700">
                                        CHF {bundle.lineTotal.toFixed(2)}
                                    </span>
                                </div>

                                {/* Bundle Products (indented) */}
                                <div className="pl-4 space-y-2 mb-3">
                                    {bundle.items.map((item) => (
                                        <div key={item.id}>
                                            <div className="text-xs md:text-sm text-gray-600">
                                                <span>{item.product.name}</span>
                                                {item.materials &&
                                                    item.materials.length >
                                                        0 && (
                                                        <span className="text-gray-400 ml-1 text-[0.625rem]">
                                                            +{' '}
                                                            {item.materials
                                                                .map(
                                                                    (m) =>
                                                                        m.name
                                                                )
                                                                .join(', ')}
                                                        </span>
                                                    )}
                                            </div>
                                            <button
                                                className="text-burnt-umber hover:text-burnt-umber-hover font-medium transition-colors"
                                                onClick={() =>
                                                    handleNoteOpen(
                                                        item.id.toString(),
                                                        item.note || ''
                                                    )
                                                }
                                            >
                                                <span className="text-[0.625rem] md:text-xs">
                                                    {t('addNote')}
                                                </span>
                                                {item.note &&
                                                    item.note.trim() && (
                                                        <span className="text-sm">
                                                            <GoDotFill className="inline text-green-600" />
                                                            <span className="text-[0.625rem] italic text-gray-500">
                                                                {' '}
                                                                {t('noteAdded')}
                                                            </span>
                                                        </span>
                                                    )}
                                            </button>
                                            {isNoteOpen.isOpen &&
                                                isNoteOpen.id ===
                                                    item.id.toString() && (
                                                    <div className="mt-1">
                                                        <textarea
                                                            value={
                                                                tempNote.id ===
                                                                item.id.toString()
                                                                    ? tempNote.text
                                                                    : item.note ||
                                                                      ''
                                                            }
                                                            onChange={(e) =>
                                                                setTempNote({
                                                                    id: item.id.toString(),
                                                                    text: e
                                                                        .target
                                                                        .value
                                                                })
                                                            }
                                                            placeholder="Spezielle Anweisungen für dieses Gericht..."
                                                            className="w-full min-h-8 p-2 border border-gray-300 rounded-md text-xs resize-none"
                                                            rows={2}
                                                        />
                                                        <div className="flex gap-2 mt-1">
                                                            <button
                                                                onClick={() =>
                                                                    handleSaveNote(
                                                                        item.id.toString(),
                                                                        tempNote.text
                                                                    )
                                                                }
                                                                className="px-2 py-0.5 bg-green-600 text-white text-[0.625rem] rounded hover:bg-green-700 transition-colors"
                                                            >
                                                                {t('save')}
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setIsNoteOpen(
                                                                        {
                                                                            id: '',
                                                                            isOpen: false
                                                                        }
                                                                    )
                                                                }
                                                                className="px-2 py-0.5 bg-gray-400 text-white text-[0.625rem] rounded hover:bg-gray-500 transition-colors"
                                                            >
                                                                {t('cancel')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>

                                {/* Bundle Controls */}
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-green-600 font-medium">
                                        -
                                        {(
                                            bundle.savings * bundle.quantity
                                        ).toFixed(2)}{' '}
                                        CHF
                                    </span>
                                    <div className="flex items-center space-x-2 p-2 rounded-full bg-light-brown/30">
                                        <button
                                            onClick={() =>
                                                handleRemoveBundle(
                                                    bundle.bundleGroupId
                                                )
                                            }
                                            className="text-black hover:text-red-700 p-1"
                                            title="Remove bundle"
                                        >
                                            <RiDeleteBin6Line className="h-2 w-2 sm:h-3 sm:w-3 md:h-4 md:w-4" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    -1
                                                )
                                            }
                                            className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                        >
                                            -
                                        </button>
                                        <span className="w-8 text-center font-medium text-black">
                                            {bundle.quantity}
                                        </span>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    1
                                                )
                                            }
                                            className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Bundle Groups (Local - not logged in) */}
                        {localBundleGroups.map((bundle) => (
                            <div
                                key={bundle.bundleGroupId}
                                className="bg-gray-50 rounded-lg p-4 shadow-sm border-l-4 border-light-brown"
                            >
                                {/* Bundle Header */}
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-xs md:text-sm xl:text-lg text-black">
                                            {bundle.campaignTitle}
                                            <span className="font-normal text-xs md:text-sm xl:text-md">
                                                {' '}
                                                <span className="text-gray-400 line-through text-[0.625rem]">
                                                    {'CHF ' +
                                                        (
                                                            (bundle.originalTotal +
                                                                bundle.materialsTotal) *
                                                            bundle.quantity
                                                        ).toFixed(2)}
                                                </span>{' '}
                                                <span className="text-light-brown text-[0.625rem]">
                                                    {'(CHF ' +
                                                        (
                                                            (bundle.bundlePrice +
                                                                bundle.materialsTotal) *
                                                            bundle.quantity
                                                        ).toFixed(2) +
                                                        ')'}
                                                </span>
                                            </span>
                                        </h4>
                                    </div>
                                    <span className="font-semibold text-xs md:text-sm xl:text-md text-gray-700">
                                        CHF {bundle.lineTotal.toFixed(2)}
                                    </span>
                                </div>

                                {/* Bundle Products (indented) */}
                                <div className="pl-4 space-y-2 mb-3">
                                    {bundle.items.map((item) => (
                                        <div key={item.id}>
                                            <div className="text-xs md:text-sm text-gray-600">
                                                <span>{item.name}</span>
                                                {item.materials &&
                                                    item.materials.length >
                                                        0 && (
                                                        <span className="text-gray-400 ml-1 text-[0.625rem]">
                                                            +{' '}
                                                            {item.materials
                                                                .map(
                                                                    (m) =>
                                                                        m.name
                                                                )
                                                                .join(', ')}
                                                        </span>
                                                    )}
                                            </div>
                                            <button
                                                className="text-burnt-umber hover:text-burnt-umber-hover font-medium transition-colors"
                                                onClick={() =>
                                                    handleNoteOpen(
                                                        item.id.toString(),
                                                        item.note || ''
                                                    )
                                                }
                                            >
                                                <span className="text-[0.625rem] md:text-xs">
                                                    {t('addNote')}
                                                </span>
                                                {item.note &&
                                                    item.note.trim() && (
                                                        <span className="text-sm">
                                                            <GoDotFill className="inline text-green-600" />
                                                            <span className="text-[0.625rem] italic text-gray-500">
                                                                {' '}
                                                                {t('noteAdded')}
                                                            </span>
                                                        </span>
                                                    )}
                                            </button>
                                            {isNoteOpen.isOpen &&
                                                isNoteOpen.id ===
                                                    item.id.toString() && (
                                                    <div className="mt-1">
                                                        <textarea
                                                            value={
                                                                tempNote.id ===
                                                                item.id.toString()
                                                                    ? tempNote.text
                                                                    : item.note ||
                                                                      ''
                                                            }
                                                            onChange={(e) =>
                                                                setTempNote({
                                                                    id: item.id.toString(),
                                                                    text: e
                                                                        .target
                                                                        .value
                                                                })
                                                            }
                                                            placeholder="Spezielle Anweisungen für dieses Gericht..."
                                                            className="w-full min-h-8 p-2 border border-gray-300 rounded-md text-xs resize-none"
                                                            rows={2}
                                                        />
                                                        <div className="flex gap-2 mt-1">
                                                            <button
                                                                onClick={() =>
                                                                    handleSaveNote(
                                                                        item.id.toString(),
                                                                        tempNote.text
                                                                    )
                                                                }
                                                                className="px-2 py-0.5 bg-green-600 text-white text-[0.625rem] rounded hover:bg-green-700 transition-colors"
                                                            >
                                                                {t('save')}
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    setIsNoteOpen(
                                                                        {
                                                                            id: '',
                                                                            isOpen: false
                                                                        }
                                                                    )
                                                                }
                                                                className="px-2 py-0.5 bg-gray-400 text-white text-[0.625rem] rounded hover:bg-gray-500 transition-colors"
                                                            >
                                                                {t('cancel')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>

                                {/* Bundle Controls */}
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-green-600 font-medium">
                                        -{bundle.savings.toFixed(2)} CHF
                                    </span>
                                    <div className="flex items-center space-x-2 p-2 rounded-full bg-light-brown/30">
                                        <button
                                            onClick={() =>
                                                handleRemoveBundle(
                                                    bundle.bundleGroupId
                                                )
                                            }
                                            className="text-black hover:text-red-700 p-1"
                                            title="Remove bundle"
                                        >
                                            <RiDeleteBin6Line className="h-2 w-2 sm:h-3 sm:w-3 md:h-4 md:w-4" />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    -1
                                                )
                                            }
                                            className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                        >
                                            -
                                        </button>
                                        <span className="w-8 text-center font-medium text-black">
                                            {bundle.quantity}
                                        </span>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    1
                                                )
                                            }
                                            className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Regular Items (excluding bundle items) */}
                        {regularItems.map((item) => {
                            const prices = getItemPrices(item);
                            return (
                                <div
                                    key={item.id}
                                    className="bg-gray-50 rounded-lg p-4 shadow-sm"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-xs md:text-sm xl:text-md xl:text-lg text-black">
                                                {item.name}{' '}
                                                {prices.hasCampaign ? (
                                                    <span className="font-normal text-xs md:text-sm xl:text-md">
                                                        <span className="text-gray-400 line-through text-[0.625rem]">
                                                            {'CHF ' +
                                                                prices.originalPrice.toFixed(
                                                                    2
                                                                )}
                                                        </span>{' '}
                                                        <span className="text-light-brown text-[0.625rem]">
                                                            {'(CHF ' +
                                                                prices.basePrice.toFixed(
                                                                    2
                                                                ) +
                                                                ')'}
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span className="font-normal text-gray-500 text-xs md:text-sm xl:text-md">
                                                        <span className="text-[0.625rem]">
                                                            {'(CHF '}
                                                        </span>
                                                        {+item.basePrice + ')'}
                                                    </span>
                                                )}
                                            </h4>
                                        </div>
                                        <span className="font-semibold text-xs md:text-sm xl:text-md text-gray-700">
                                            CHF {prices.totalPrice.toFixed(2)}
                                        </span>
                                    </div>

                                    {item.materials &&
                                        item.materials.length > 0 && (
                                            <div className="flex mb-3 items-center">
                                                <p className="mr-2 text-sm xl:text-md font-medium text-gray-700">
                                                    Extras:
                                                </p>
                                                <p className="text-xs xl:text-sm text-gray-600">
                                                    {item.materials
                                                        .map((m) => m.name)
                                                        .join(', ')}
                                                </p>
                                            </div>
                                        )}

                                    <div className="flex items-center justify-between">
                                        <button
                                            className="text-burnt-umber hover:text-burnt-umber-hover font-medium transition-colors"
                                            onClick={() =>
                                                handleNoteOpen(
                                                    item.id.toString(),
                                                    item.note || ''
                                                )
                                            }
                                        >
                                            <span className="text-xs md:text-sm lg:text-md text-center">
                                                {t('addNote')}
                                            </span>
                                            <span className="text-sm">
                                                {item.note &&
                                                item.note.trim() ? (
                                                    <>
                                                        <GoDotFill className="inline text-green-600" />
                                                        <span className="text-xs italic text-gray-500">
                                                            {' '}
                                                            {t('noteAdded')}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-xs italic text-gray-500">
                                                        {' '}
                                                    </span>
                                                )}
                                            </span>
                                        </button>
                                        <div className="flex items-center space-x-2 p-2 rounded-full bg-light-brown/30">
                                            <button
                                                onClick={() =>
                                                    removeFromCart(item.id)
                                                }
                                                className="text-black hover:text-red-700 p-1"
                                                title="Remove item"
                                            >
                                                <RiDeleteBin6Line className="h-2 w-2 sm:h-3 sm:w-3 md:h-4 md:w-4" />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item.id,
                                                        item.quantity - 1
                                                    )
                                                }
                                                className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                            >
                                                -
                                            </button>
                                            <span className="w-8 text-center font-medium text-black">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item.id,
                                                        item.quantity + 1
                                                    )
                                                }
                                                className="h-4 w-4 sm:h-6 sm:w-6 rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    {isNoteOpen.isOpen &&
                                        isNoteOpen.id ===
                                            item.id.toString() && (
                                            <div className="mt-3">
                                                <textarea
                                                    value={
                                                        tempNote.id ===
                                                        item.id.toString()
                                                            ? tempNote.text
                                                            : item.note
                                                    }
                                                    onChange={(e) =>
                                                        setTempNote({
                                                            id: item.id.toString(),
                                                            text: e.target.value
                                                        })
                                                    }
                                                    placeholder="Spezielle Anweisungen für dieses Gericht..."
                                                    className="w-full min-h-10 p-2 border border-gray-300 rounded-md text-sm resize-none"
                                                    rows={3}
                                                />
                                                <div className="flex gap-2 mt-2">
                                                    <button
                                                        onClick={() =>
                                                            handleSaveNote(
                                                                item.id.toString(),
                                                                tempNote.text
                                                            )
                                                        }
                                                        className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                                                    >
                                                        {t('save')}
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setIsNoteOpen({
                                                                id: '',
                                                                isOpen: false
                                                            })
                                                        }
                                                        className="px-3 py-1 bg-gray-400 text-white text-xs rounded hover:bg-gray-500 transition-colors"
                                                    >
                                                        {t('cancel')}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Campaign Slider */}
                {campaigns.length > 0 && (
                    <div className="flex-shrink-0 px-4 py-2 border-t border-gray-100">
                        <CartCampaignSlider
                            campaigns={campaigns}
                            onAddToCart={addCampaignToBasket}
                        />
                    </div>
                )}

                {/* Fixed Footer - Summary & Checkout */}
                <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50">
                    {/* Show original subtotal only if there's a campaign discount */}
                    {campaignAdjustedTotal < (cartToUse?.total || 0) && (
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-medium text-xs md:text-sm text-gray-400">
                                {t('subtotal')}
                            </span>
                            <span className="font-semibold text-xs md:text-sm text-gray-400 line-through">
                                CHF {cartToUse?.total.toFixed(2)}
                            </span>
                        </div>
                    )}
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs md:text-sm lg:text-md xl:text-lg font-semibold text-gray-800">
                            {t('total')}
                        </span>
                        <span className="text-xs md:text-sm lg:text-md xl:text-lg font-bold text-gray-800">
                            CHF {campaignAdjustedTotal.toFixed(2)}
                        </span>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={isCheckoutDisabled}
                        className={`w-full py-3 rounded-full font-medium transition-colors ${
                            isCheckoutDisabled
                                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                : 'bg-red-900 text-white hover:bg-red-800'
                        }`}
                    >
                        {t('checkout')}
                    </button>
                </div>
            </aside>
        </>
    );
}
