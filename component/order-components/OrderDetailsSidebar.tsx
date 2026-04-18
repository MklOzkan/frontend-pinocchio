'use client';

import React, { useEffect, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { IoClose } from 'react-icons/io5';
import { MdDeliveryDining, MdAccessTime, MdPhone, MdLocationOn } from 'react-icons/md';
import { IoStorefront } from 'react-icons/io5';
import { BsReceipt } from 'react-icons/bs';
import { UserOrderResponseDto, OrderResponseItem } from '@/types/order-types';

interface OrderDetailsSidebarProps {
    order: UserOrderResponseDto | null;
    isOpen: boolean;
    onClose: () => void;
    onCancelOrder?: (orderId: number) => void;
    isCancelling?: boolean;
    isActiveOrder?: boolean;
}

export default function OrderDetailsSidebar({
    order,
    isOpen,
    onClose,
    onCancelOrder,
    isCancelling = false,
    isActiveOrder = false
}: OrderDetailsSidebarProps) {
    const t = useTranslations('myOrders');
    const tc = useTranslations('campaign');

    // Separate bundle items from regular items
    const bundleItemIds = useMemo(() => {
        const ids = new Set<number>();
        if (order?.bundleGroups) {
            for (const bundle of order.bundleGroups) {
                for (const item of bundle.items) {
                    ids.add(item.id);
                }
            }
        }
        return ids;
    }, [order?.bundleGroups]);

    const regularItems = useMemo(() => {
        if (!order?.products) return [];
        return order.products.filter(item => !bundleItemIds.has(item.id));
    }, [order?.products, bundleItemIds]);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    // Handle backdrop click
    const handleBackdropClick = useCallback(
        (e: React.MouseEvent) => {
            if (e.target === e.currentTarget) {
                onClose();
            }
        },
        [onClose]
    );

    // Get time ago string
    const getTimeAgo = (date: Date): string => {
        const now = new Date();
        const orderDate = new Date(date);
        const diffMs = now.getTime() - orderDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return '< 1 ' + t('minutes');
        if (diffMins < 60) return diffMins + ' ' + t('minutes');
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return diffHours + 'h';
        const diffDays = Math.floor(diffHours / 24);
        return diffDays + 'd';
    };

    // Format date
    const formatDate = (date: Date): string => {
        return new Date(date).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    // Get status color
    const getStatusColor = (status: number): string => {
        switch (status) {
            case 1: return 'bg-amber-400'; // Received
            case 2: return 'bg-amber-400'; // Preparing
            case 3: return 'bg-blue-500'; // On Delivery
            case 4: return 'bg-green-500'; // Delivered
            case 5: return 'bg-red-500'; // Cancelled
            case 6: return 'bg-blue-400'; // Confirmed
            default: return 'bg-gray-400';
        }
    };

    // Get status text
    const getStatusText = (status: number): string => {
        switch (status) {
            case 1: return t('received');
            case 2: return t('preparing');
            case 3: return t('onDelivery');
            case 4: return t('delivered');
            case 5: return t('cancelled');
            case 6: return t('confirmed');
            default: return '';
        }
    };

    if (!order) return null;

    const canCancel = isActiveOrder && order.status === 1;

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-[998] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={handleBackdropClick}
            />

            {/* Sidebar */}
            <div
                className={`fixed top-0 right-0 z-[999] min-h-[100dvh] h-full w-full sm:w-[420px] md:w-[480px] bg-white shadow-2xl transform transition-transform duration-300 ease-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                {/* Header */}
                <div className="sticky top-0 bg-white z-10 px-5 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">
                            {isActiveOrder ? t('activeOrders') : t('oldOrders')}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            aria-label={t('close')}
                        >
                            <IoClose className="w-6 h-6 text-gray-600" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="overflow-y-auto h-[calc(100dvh-70px)] px-5 py-4">
                    {/* Order Info Card */}
                    <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        {/* Order Number & Status */}
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <BsReceipt className="w-5 h-5 text-gray-500" />
                                <span className="font-semibold text-gray-900">
                                    #{order.orderNumber}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full ${getStatusColor(order.status)}`} />
                                <span className="text-sm font-medium text-gray-700">
                                    {getStatusText(order.status)}
                                </span>
                            </div>
                        </div>

                        {/* Payment */}
                        <div className="flex items-center justify-between py-3 border-t border-gray-200">
                            <span className="text-sm font-semibold text-gray-700">
                                {t('payment')}:
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    {order.paymentMethod.name}
                                </span>
                                <span
                                    className={`px-2 py-0.5 text-xs font-medium rounded ${
                                        order.isPaid
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                    {order.isPaid ? t('paid') : t('notPaid')}
                                </span>
                            </div>
                        </div>

                        {/* Order Type */}
                        <div className="flex items-center justify-between py-3 border-t border-gray-200">
                            <span className="text-sm font-semibold text-gray-700">
                                {order.orderType === 'DELIVERY' ? t('delivery') : t('pickup')}:
                            </span>
                            <div className="flex items-center gap-2">
                                {order.orderType === 'DELIVERY' ? (
                                    <MdDeliveryDining className="w-5 h-5 text-gray-500" />
                                ) : (
                                    <IoStorefront className="w-5 h-5 text-gray-500" />
                                )}
                                <span className="text-sm text-gray-600">
                                    {order.orderType === 'DELIVERY'
                                        ? t('deliveryToHome')
                                        : t('selfPickup')}
                                </span>
                            </div>
                        </div>

                        {/* Time Info */}
                        <div className="flex items-center gap-2 py-3 border-t border-gray-200">
                            <MdAccessTime className="w-5 h-5 text-gray-500" />
                            <span className="text-sm text-gray-600">
                                {t('orderedAgo', { time: getTimeAgo(order.createdAt) })}
                            </span>
                        </div>

                        {/* Estimated Delivery/Pickup Time - Only for active orders */}
                        {isActiveOrder && order.isLaterPlanned && order.laterPlannedTime && (
                            <div className="flex items-center gap-2 py-3 border-t border-gray-200">
                                <MdAccessTime className="w-5 h-5 text-blue-500" />
                                <span className="text-sm text-gray-600">
                                    {order.orderType === 'DELIVERY'
                                        ? t('deliveryIn', { time: order.laterPlannedTime })
                                        : t('pickupIn', { time: order.laterPlannedTime })}
                                </span>
                            </div>
                        )}

                        {/* Estimated Delivery Time from admin approval */}
                        {isActiveOrder && order.estimatedDeliveryTime && !order.isLaterPlanned && (
                            <div className="flex items-center gap-2 py-3 border-t border-gray-200">
                                <MdAccessTime className="w-5 h-5 text-blue-500" />
                                <span className="text-sm text-gray-600">
                                    {order.orderType === 'DELIVERY'
                                        ? t('deliveryIn', { time: `~${order.estimatedDeliveryTime}` })
                                        : t('pickupIn', { time: `~${order.estimatedDeliveryTime}` })}
                                </span>
                            </div>
                        )}

                        {/* Address - Only for delivery */}
                        {order.orderType === 'DELIVERY' && order.deliveryAddress && (
                            <div className="flex items-start gap-2 py-3 border-t border-gray-200">
                                <MdLocationOn className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                                <span className="text-sm text-gray-600">
                                    {order.deliveryAddress.streetName} {order.deliveryAddress.buildingNumber}
                                    {order.deliveryAddress.apartmentNumber && `, ${order.deliveryAddress.apartmentNumber}`}
                                    , {order.deliveryAddress.postalCode} {order.deliveryAddress.localityName}
                                </span>
                            </div>
                        )}

                        {/* Order Note */}
                        {order.note && (
                            <div className="py-3 border-t border-gray-200">
                                <span className="text-sm font-semibold text-gray-700 block mb-1">
                                    {t('orderNote')}:
                                </span>
                                <p className="text-sm text-gray-600 italic">
                                    &quot;{order.note}&quot;
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Order Content */}
                    <div className="mb-4">
                        <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <span className="w-1 h-5 bg-[#8b4513] rounded-full" />
                            {t('orderContent')}
                        </h3>

                        <div className="space-y-3">
                            {/* Bundle Groups */}
                            {order.bundleGroups && order.bundleGroups.length > 0 && order.bundleGroups.map((bundle) => (
                                <div
                                    key={bundle.bundleGroupId}
                                    className="bg-white border border-[#8b4513]/30 rounded-lg p-3"
                                >
                                    {/* Bundle Header */}
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 text-xs font-semibold bg-[#8b4513]/10 text-[#8b4513] rounded">
                                                {tc('bundle')}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {bundle.quantity}x
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm font-medium text-[#8b4513]">
                                                CHF {bundle.bundleTotalPrice.toFixed(2)}
                                            </span>
                                            {bundle.savings > 0 && (
                                                <div className="flex items-center gap-1 justify-end">
                                                    <span className="text-xs text-gray-400 line-through">
                                                        CHF {bundle.originalTotalPrice.toFixed(2)}
                                                    </span>
                                                    <span className="text-xs text-green-600 font-medium">
                                                        -{bundle.savings.toFixed(2)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    {/* Bundle Items */}
                                    <div className="pl-3 space-y-1 border-l-2 border-[#8b4513]/20">
                                        {bundle.items.map((item) => (
                                            <div key={item.id} className="flex items-start justify-between">
                                                <div>
                                                    <span className="text-sm text-gray-700">{item.productName}</span>
                                                    {item.materials && item.materials.length > 0 && (
                                                        <p className="text-xs text-gray-400">
                                                            + {item.materials.map((m) => m.materialName).join(', ')}
                                                        </p>
                                                    )}
                                                    {item.note && (
                                                        <p className="text-xs text-gray-400 italic">&quot;{item.note}&quot;</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Regular & Campaign Items */}
                            {regularItems.map((product, index) => (
                                <div
                                    key={product.id || index}
                                    className={`bg-white border rounded-lg p-3 ${
                                        product.isCampaignItem ? 'border-green-200' : 'border-gray-200'
                                    }`}
                                >
                                    {/* Product Name & Price */}
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900">
                                                {product.quantity}x {product.productName}
                                            </span>
                                            {product.isCampaignItem && product.discountValue && (
                                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 rounded">
                                                    {product.discountType === 'RATE'
                                                        ? `-${product.discountValue}%`
                                                        : `-CHF ${product.discountValue.toFixed(2)}`}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <span className="text-sm font-medium text-[#8b4513]">
                                                CHF {product.orderItemTotalPrice.toFixed(2)}
                                            </span>
                                            {product.isCampaignItem && product.originalPrice && (
                                                <div>
                                                    <span className="text-xs text-gray-400 line-through">
                                                        CHF {(product.originalPrice * product.quantity).toFixed(2)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Materials */}
                                    {product.materials && product.materials.length > 0 && (
                                        <div className="mt-2">
                                            <span className="text-xs text-gray-500 font-medium">
                                                {t('extraMaterials')}:
                                            </span>
                                            <p className="text-sm text-gray-600">
                                                {product.materials
                                                    .map((m) => m.materialName)
                                                    .join(', ')}
                                            </p>
                                        </div>
                                    )}

                                    {/* Product Note */}
                                    {product.note && (
                                        <div className="mt-2">
                                            <span className="text-xs text-gray-500 font-medium">
                                                {t('productNote')}:
                                            </span>
                                            <p className="text-sm text-gray-600 italic">
                                                &quot;{product.note}&quot;
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Total */}
                    <div className="bg-[#8b4513]/10 rounded-xl p-4 mb-4">
                        <div className="flex items-center justify-between">
                            <span className="text-base font-semibold text-gray-900">
                                Total
                            </span>
                            <span className="text-xl font-bold text-[#8b4513]">
                                CHF {order.totalPrice.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {/* Cancel Button - Only for received orders */}
                    {canCancel && onCancelOrder && (
                        <button
                            onClick={() => {
                                    onCancelOrder(order.id);
                            }}
                            disabled={isCancelling}
                            className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-semibold rounded-lg transition-colors"
                        >
                            {isCancelling ? '...' : t('cancelOrder')}
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}
