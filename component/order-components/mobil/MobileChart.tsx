import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
import { useTranslations } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import { ClosedNotificationType } from '@/types/settings-types';
import { useDeliveryZone } from '@/hooks/useDeliveryZone';
import DeliveryZoneWarning from '../DeliveryZoneWarning';
import CartCampaignSlider from '../CartCampaignSlider';
import { useCampaignContext } from '@/contexts/CampaignContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';
import { useAppAuth } from '@/hooks/useAppAuth';

interface MobileCartProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function MobileCart({ isOpen, onClose }: MobileCartProps) {
    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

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
    const { accessToken, customerId, hasFreshAccessToken, isAuthenticated } =
        useAppAuth();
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

    // Set of basket IDs that belong to DB bundles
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

    // Local bundle groups (for non-logged-in users)
    const localBundleGroups = useMemo(() => {
        if (isLoggedIn) return [];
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

    // IDs of local bundle items
    const localBundleItemIds = useMemo(() => {
        const ids = new Set<string>();
        for (const group of localBundleGroups) {
            for (const item of group.items) {
                ids.add(item.id);
            }
        }
        return ids;
    }, [localBundleGroups]);

    // Bundle quantity change handler
    const handleBundleQuantityChange = async (
        bundleGroupId: string,
        currentQuantity: number,
        delta: number
    ) => {
        const newQuantity = currentQuantity + delta;
        if (isLoggedIn && userId) {
            try {
                if (newQuantity < 1) {
                    await campaignService.removeBundle({
                        bundleGroupId,
                        userId
                    });
                } else {
                    await campaignService.updateBundleQuantity({
                        bundleGroupId,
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
            try {
                await campaignService.removeBundle({ bundleGroupId, userId });
                queryClient.invalidateQueries({ queryKey: ['baskets'] });
                queryClient.invalidateQueries({ queryKey: ['grouped-basket'] });
            } catch (error) {
                console.error('Error removing bundle:', error);
            }
        } else {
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
    const cartToUse: CartState | CartStateResponse = isLoggedIn
        ? (cartResponse as CartStateResponse) || {
              items: [],
              total: 0,
              itemCount: 0
          }
        : (cart as CartState);

    // Regular items = all items minus bundle items (both DB and local)
    const regularItems = useMemo(() => {
        if (!cartToUse?.items) return [];
        return cartToUse.items.filter(
            (item) =>
                !bundleItemIds.has(item.id.toString()) &&
                !localBundleItemIds.has(item.id.toString())
        );
    }, [cartToUse?.items, bundleItemIds, localBundleItemIds]);

    // Compute campaign-adjusted cart total
    const campaignAdjustedTotal = useMemo(() => {
        if (groupedBasket?.summary) {
            return groupedBasket.summary.grandTotal;
        }
        const bundleTotal = localBundleGroups.reduce(
            (sum, bundle) => sum + bundle.lineTotal,
            0
        );
        const regularTotal = regularItems.reduce((sum, item) => {
            const prices = getItemPrices(item);
            return sum + prices.totalPrice;
        }, 0);
        return bundleTotal + regularTotal;
    }, [regularItems, getItemPrices, groupedBasket, localBundleGroups]);

    // Delivery zone check
    const deliveryZoneCheck = useDeliveryZone({
        userId,
        orderType,
        cartTotal: cartToUse?.total || 0,
        isLoggedIn
    });

    // Determine if checkout should be disabled
    const isCheckoutDisabled =
        !closedStatus?.canOrder || !deliveryZoneCheck.canCheckout;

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

    // Don't render anything if not open
    if (!isOpen) {
        return null;
    }

    if (cartToUse.items.length === 0) {
        return (
            <>
                <div
                    className="fixed inset-0 bg-black/50 z-90"
                    onClick={onClose}
                />
                <aside className="fixed top-0 right-0 w-full h-[100dvh] bg-white z-100 px-6 py-4 overflow-y-auto">
                    {closedStatus && !closedStatus.canOrder && (
                        <div className="text-center  bg-red-500 text-white p-2 rounded mb-2">
                            {getMessage()}
                        </div>
                    )}
                    <div className="flex justify-center w-full my-16 mx-auto">
                        <button
                            onClick={onClose}
                            className="fixed w-8 h-8 top-4 right-4 border-b-3 rounded-full text-gray-700 hover:bg-gray-100 transition-colors"
                        >
                            x
                        </button>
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
                        <div className="flex-shrink-0 px-4 pb-4">
                            <CartCampaignSlider
                                campaigns={campaigns}
                                compact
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
            <div className="fixed inset-0 bg-black/50 z-90" onClick={onClose} />
            <aside className="fixed top-0 right-0 w-full h-[100dvh] bg-white z-100 flex flex-col">
                {/* Fixed Header */}
                <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200">
                    {closedStatus && !closedStatus.canOrder && (
                        <div className="text-center  bg-red-500 text-white p-2 rounded mb-2">
                            {getMessage()}
                        </div>
                    )}
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg sm:text-xl font-semibold text-black">
                            {t('cart')}
                        </h2>
                        <button
                            onClick={onClose}
                            aria-label="Schließen"
                            className="w-8 h-8 hover:bg-gray-100 border-b-3 rounded-full transition-colors flex items-center justify-center text-xl font-bold text-gray-700"
                        >
                            ×
                        </button>
                    </div>

                    {/* Delivery Zone Warning - only show if store is open */}
                    {closedStatus?.canOrder && (
                        <DeliveryZoneWarning
                            zoneCheck={deliveryZoneCheck}
                            className="mb-4"
                        />
                    )}

                    {/* Order Type Toggle */}
                    <div className="relative grid grid-cols-2 rounded-2xl border border-gray-600 bg-white p-1">
                        {/* Sliding Background */}
                        <div
                            className={`absolute top-0 left-0 h-[calc(100%)] w-[calc(50%)] rounded-2xl border border-gray-600 bg-light-brown transition-transform duration-300 ease-in-out ${
                                orderType === 'DELIVERY'
                                    ? 'translate-x-0'
                                    : 'translate-x-full'
                            }`}
                        ></div>

                        {/* DELIVERY Button */}
                        <button
                            onClick={() => setOrderType('DELIVERY')}
                            className={`relative z-10 flex items-center justify-center rounded-2xl gap-2 py-2 text-md font-bold transition-colors duration-300 ${
                                orderType === 'DELIVERY'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <MdOutlineDeliveryDining className="h-4 w-4" />
                            <span className="text-xs">{t('delivery')}</span>
                        </button>

                        {/* Pickup Button */}
                        <button
                            onClick={() => setOrderType('PICKUP')}
                            className={`relative z-10 flex items-center justify-center rounded-2xl gap-2 py-2 text-md font-bold transition-colors duration-300 ${
                                orderType === 'PICKUP'
                                    ? 'text-white'
                                    : 'text-gray-600 hover:text-black'
                            }`}
                        >
                            <BsBasket3 className="h-3 w-3" />
                            <span className="text-xs">{t('pickup')}</span>
                        </button>
                    </div>
                </div>

                {/* Scrollable Content with Custom Scrollbar */}
                <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4">
                    <div className="space-y-4">
                        {/* Bundle Groups (DB - logged in) */}
                        {groupedBasket?.bundleGroups?.map((bundle) => (
                            <div
                                key={bundle.bundleGroupId}
                                className="bg-gray-50 rounded-lg p-3 border border-gray-100 border-l-4 border-l-light-brown"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-sm font-semibold text-gray-900 flex-1">
                                        {bundle.campaignTitle}
                                    </h4>
                                    <span className="font-semibold text-xs text-gray-900 whitespace-nowrap ml-2">
                                        CHF {bundle.lineTotal.toFixed(2)}
                                    </span>
                                </div>
                                <div className="pl-3 space-y-2 mb-2">
                                    {bundle.items.map((item) => (
                                        <div key={item.id}>
                                            <div className="text-xs text-gray-600">
                                                <span>{item.product.name}</span>
                                                {item.materials &&
                                                    item.materials.length >
                                                        0 && (
                                                        <span className="text-gray-400 ml-1 text-[0.6rem]">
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
                                                <span className="text-[0.6rem]">
                                                    {t('addNote')}
                                                </span>
                                                {item.note &&
                                                    item.note.trim() && (
                                                        <span className="text-sm">
                                                            <GoDotFill className="inline text-green-600" />
                                                            <span className="text-[0.6rem] italic text-gray-500">
                                                                {' '}
                                                                ({t('added')})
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
                                                            className="w-full min-h-8 p-2 border border-gray-300 rounded-md text-xs resize-none focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-20"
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
                                                                className="px-2 py-0.5 bg-green-600 text-white text-[0.6rem] rounded hover:bg-green-700 transition-colors"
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
                                                                className="px-2 py-0.5 bg-gray-400 text-white text-[0.6rem] rounded hover:bg-gray-500 transition-colors"
                                                            >
                                                                {t('cancel')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[0.6rem] text-green-600 font-medium">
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
                                            title={t('remove')}
                                            aria-label={t('remove')}
                                        >
                                            <RiDeleteBin6Line size={10} />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    -1
                                                )
                                            }
                                            className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center text-xs text-gray-700"
                                        >
                                            -
                                        </button>
                                        <span className="w-4 text-xs text-center font-medium text-gray-900">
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
                                            className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center text-xs text-gray-700"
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
                                className="bg-gray-50 rounded-lg p-3 border border-gray-100 border-l-4 border-l-light-brown"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-sm font-semibold text-gray-900 flex-1">
                                        {bundle.campaignTitle}
                                    </h4>
                                    <span className="font-semibold text-xs text-gray-900 whitespace-nowrap ml-2">
                                        CHF {bundle.lineTotal.toFixed(2)}
                                    </span>
                                </div>
                                <div className="pl-3 space-y-2 mb-2">
                                    {bundle.items.map((item) => (
                                        <div key={item.id}>
                                            <div className="text-xs text-gray-600">
                                                <span>{item.name}</span>
                                                {item.materials &&
                                                    item.materials.length >
                                                        0 && (
                                                        <span className="text-gray-400 ml-1 text-[0.6rem]">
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
                                                <span className="text-[0.6rem]">
                                                    {t('addNote')}
                                                </span>
                                                {item.note &&
                                                    item.note.trim() && (
                                                        <span className="text-sm">
                                                            <GoDotFill className="inline text-green-600" />
                                                            <span className="text-[0.6rem] italic text-gray-500">
                                                                {' '}
                                                                ({t('added')})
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
                                                            className="w-full min-h-8 p-2 border border-gray-300 rounded-md text-xs resize-none focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-20"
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
                                                                className="px-2 py-0.5 bg-green-600 text-white text-[0.6rem] rounded hover:bg-green-700 transition-colors"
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
                                                                className="px-2 py-0.5 bg-gray-400 text-white text-[0.6rem] rounded hover:bg-gray-500 transition-colors"
                                                            >
                                                                {t('cancel')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[0.6rem] text-green-600 font-medium">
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
                                            title={t('remove')}
                                            aria-label={t('remove')}
                                        >
                                            <RiDeleteBin6Line size={10} />
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleBundleQuantityChange(
                                                    bundle.bundleGroupId,
                                                    bundle.quantity,
                                                    -1
                                                )
                                            }
                                            className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center text-xs text-gray-700"
                                        >
                                            -
                                        </button>
                                        <span className="w-4 text-xs text-center font-medium text-gray-900">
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
                                            className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center text-xs text-gray-700"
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
                                    className="bg-gray-50 rounded-lg p-3 border border-gray-100"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex-1">
                                            <h4 className="text-sm font-semibold text-gray-900">
                                                {item.name}
                                            </h4>
                                        </div>
                                        {prices.hasCampaign ? (
                                            <div className="flex items-center gap-1 ml-2 whitespace-nowrap">
                                                <span className="text-[0.6rem] text-gray-400 line-through">
                                                    CHF{' '}
                                                    {prices.originalPrice.toFixed(
                                                        2
                                                    )}
                                                </span>
                                                <span className="font-semibold text-xs text-light-brown">
                                                    CHF{' '}
                                                    {prices.totalPrice.toFixed(
                                                        2
                                                    )}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="font-semibold text-xs text-gray-900 whitespace-nowrap ml-2">
                                                CHF{' '}
                                                {Number(item.price).toFixed(2)}
                                            </span>
                                        )}
                                    </div>

                                    {item.materials &&
                                        item.materials.length > 0 && (
                                            <div className="mb-3">
                                                <p className="text-xs text-gray-500">
                                                    🧂{' '}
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
                                            <span className="text-xs">
                                                {t('addNote')}
                                            </span>
                                            <span className="text-sm">
                                                {item.note &&
                                                item.note.trim() ? (
                                                    <>
                                                        <GoDotFill className="inline text-green-600" />
                                                        <span className="text-xs italic text-gray-500">
                                                            {' '}
                                                            ({t('added')})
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
                                                <RiDeleteBin6Line size={10} />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item.id,
                                                        item.quantity - 1
                                                    )
                                                }
                                                className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center hover:bg-gray-50 text-xs text-gray-700"
                                            >
                                                -
                                            </button>
                                            <span className="w-4 text-xs text-center font-medium text-gray-900">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        item.id,
                                                        item.quantity + 1
                                                    )
                                                }
                                                className="h-4 w-4 rounded-full bg-white border border-gray-600 flex items-center justify-center hover:bg-gray-50 text-xs text-gray-700"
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
                                                    className="w-full min-h-10 p-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-20"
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
                    <div className="flex-shrink-0 px-3 py-2 border-t border-gray-100">
                        <CartCampaignSlider
                            campaigns={campaigns}
                            compact
                            onAddToCart={addCampaignToBasket}
                        />
                    </div>
                )}

                {/* Fixed Footer - Summary */}
                <div className="flex-shrink-0 border-t border-gray-200 px-4 py-4 bg-gray-50">
                    <div className="space-y-2 mb-4">
                        {/* Show original subtotal with strikethrough if campaign discount applies */}
                        {campaignAdjustedTotal < (cartToUse?.total || 0) && (
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-xs text-gray-400">
                                    {t('subtotal')}
                                </span>
                                <span className="font-semibold text-xs text-gray-400 line-through">
                                    CHF {cartToUse.total.toFixed(2)}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                            <span className="text-sm font-semibold text-gray-900">
                                {t('total')}
                            </span>
                            <span className="text-sm font-bold text-gray-900">
                                CHF {campaignAdjustedTotal.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={isCheckoutDisabled}
                        className={`w-full py-3 rounded-full font-medium active:scale-95 transition-all duration-200 shadow-md ${
                            isCheckoutDisabled
                                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                : 'bg-light-brown text-white hover:bg-light-brown-hover'
                        }`}
                    >
                        {t('checkout')}
                    </button>
                </div>
            </aside>
        </>
    );
}
