'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useUsers } from '@/hooks/useUsers';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { orderService } from '@/services/orderService';
import Loading from '@/component/ui/loading';
import ShowProductsInBasket from '@/component/protected-components/pay-order-components/ShowProductsInBasket';
import PayOrder from '@/component/protected-components/pay-order-components/PayOrder';
import { useAddresses } from '@/hooks/useAddresses';
import EditOrSetAddress from '@/component/protected-components/pay-order-components/EditOrSetAddress';
import { AddressResponseDto } from '@/types/address-types';
import { useOrders } from '@/hooks/useOrders';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { campaignService } from '@/services/campaignService';
import { OrderCampaignInCreateOrder } from '@/types/order-types';
import { GroupedBasketResponse } from '@/types/basket-types';

export default function PayOrderPage() {
    const { data: session, status } = useRequireAuth();
    const locale = useLocale();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { cartResponse } = useCart();
    const { userData } = useUsers();

    const [deliveryType, setDeliveryType] = useState(
        searchParams.get('deliveryType') || 'DELIVERY'
    );
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
        number | null
    >(null);
    const [deliveryTime, setDeliveryTime] = useState('asap');
    const [scheduledDateTime, setScheduledDateTime] = useState<Date | null>(
        null
    );
    const [scheduledTime, setScheduledTime] = useState('');
    const [orderNote, setOrderNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isBasketItemsOpen, setIsBasketItemsOpen] = useState(false);
    const [isEditAddressOpen, setIsEditAddressOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] =
        useState<AddressResponseDto | null>(null);

    const customerId = session?.customerId ? Number(session.customerId) : 0;

    const { createOrder, isCreateOrderSuccess, isCreateOrderLoading } =
        useOrders(customerId, 0);

    // Only redirect if cart is empty AND we're not in the middle of creating an order
    useEffect(() => {
        if (
            cartResponse &&
            cartResponse.items.length === 0 &&
            !isSubmitting &&
            !isCreateOrderLoading
        ) {
            router.push(`/${locale}/orders`);
        }
    }, [cartResponse, router, locale, isSubmitting, isCreateOrderLoading]);

    // Reset isSubmitting when mutation completes
    useEffect(() => {
        if (isCreateOrderSuccess || !isCreateOrderLoading) {
            setIsSubmitting(false);
        }
    }, [isCreateOrderSuccess, isCreateOrderLoading]);

    const {
        addresses,
        isFetchAddressesLoading
    } = useAddresses(userData?.id);

    // flag: kullanıcı manuel seçti mi?
    const hasUserSelectedAddressRef = useRef(false);

    // Set default only when user didn't choose manually
    useEffect(() => {
        if (!addresses || addresses.length === 0) return;

        // Eğer kullanıcı daha önce manuel seçtiyse otomatik atamayı engelle
        if (hasUserSelectedAddressRef.current) return;

        const def = addresses.find((a) => a.isDefault) || addresses[0] || null;
        setSelectedAddress(def);
    }, [addresses]);

    // Handler: kullanıcı UI üzerinden adres seçtiğinde çağrılmalı
    const onSelectAddress = (addr: AddressResponseDto) => {
        setSelectedAddress(addr);
        hasUserSelectedAddressRef.current = true; // artık otomatik atama yapılmasın
    };

    // Eğer seçili adres artık listede yoksa (silindiyse) ref'i sıfırla ve fallback yap
    useEffect(() => {
        if (!selectedAddress) return;

        const exists = addresses?.some((a) => a.id === selectedAddress.id);
        if (!exists) {
            hasUserSelectedAddressRef.current = false;
            const def =
                addresses?.find((a) => a.isDefault) || addresses?.[0] || null;
            setSelectedAddress(def || null);
        }
    }, [addresses, selectedAddress]);

    const {
        data: paymentMethods,
        isLoading: isLoadingPaymentMethods,
        error: paymentMethodsError
    } = useQuery({
        queryKey: ['payment-methods', locale, deliveryType],
        queryFn: () => {
            return orderService.fetchPaymentMethods({ locale, deliveryType });
        },
        enabled: Boolean(deliveryType),
        staleTime: 5 * 60 * 1000 // 5 minutes
    });

    // Fetch grouped basket for correct campaign pricing
    const { data: groupedBasket } = useQuery<GroupedBasketResponse>({
        queryKey: ['grouped-basket', customerId],
        queryFn: () => campaignService.fetchGroupedBasket(customerId),
        enabled: customerId > 0,
        staleTime: 30 * 1000 // 30 seconds
    });

    // Compute correct total using grouped basket (includes campaign discounts)
    const hasCampaigns = groupedBasket && (
        (groupedBasket.bundleGroups?.length > 0) ||
        (groupedBasket.campaignItems?.length > 0)
    );
    const orderTotal = hasCampaigns
        ? groupedBasket.summary.grandTotal
        : (cartResponse?.total || 0);
    const totalSavings = hasCampaigns
        ? groupedBasket.summary.totalSavings
        : 0;

    // Create order function
    const handleCreateOrder = async () => {
        if (!selectedPaymentMethod) {
            alert('Bitte wählen Sie eine Zahlungsmethode aus');
            return;
        }

        if (!cartResponse?.items || cartResponse.items.length === 0) {
            alert('Ihr Warenkorb ist leer');
            return;
        }

        setIsSubmitting(true);

        try {
            // Only BUNDLE campaigns need the campaigns[] array.
            // PRODUCT/CATEGORY campaign discounts are auto-applied by backend.
            let campaigns: OrderCampaignInCreateOrder[] | undefined;
            const bundleItemIds = new Set<number>();

            if (groupedBasket?.bundleGroups && groupedBasket.bundleGroups.length > 0) {
                campaigns = [];
                for (const bundle of groupedBasket.bundleGroups) {
                    for (const item of bundle.items) {
                        bundleItemIds.add(item.id);
                    }
                    campaigns.push({
                        campaignId: bundle.campaignId,
                        quantity: bundle.quantity,
                        bundleGroupId: bundle.bundleGroupId,
                        items: bundle.items.map((item) => ({
                            productId: item.product.id,
                            materialsIds: item.materials?.map((m) => m.id) || [],
                            note: item.note || ''
                        }))
                    });
                }
            }

            // All non-bundle items go to products[] (backend auto-applies campaign discounts)
            const products = cartResponse.items
                .filter((item) => !bundleItemIds.has(Number(item.id)))
                .map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    note: item.note || '',
                    materialsIds: item?.materials
                        ? item?.materials.map((material) => material.id) || []
                        : []
                }));

            // Prepare CreateOrderDto — use campaign-aware total
            const orderData = {
                customerId,
                products,
                totalPrice: orderTotal,
                paymentMethodId: selectedPaymentMethod,
                orderType: deliveryType,
                note: orderNote,
                deliveryAddressId: selectedAddress?.id || undefined,
                isLaterPlanned: deliveryTime === 'later',
                laterPlannedDate:
                    deliveryTime === 'later' && scheduledDateTime
                        ? scheduledDateTime
                        : undefined,
                laterPlannedTime:
                    deliveryTime === 'later' ? scheduledTime : undefined,
                campaigns: campaigns && campaigns.length > 0 ? campaigns : undefined
            };

            // Call createOrder mutation
            createOrder({ orderData, locale });
        } catch (error) {
            console.error('Error creating order:', error);
            alert('Fehler beim Erstellen der Bestellung');
            setIsSubmitting(false);
        }
    };

    // Toggle basket items visibility
    const toggleBasketItems = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsBasketItemsOpen(!isBasketItemsOpen);
    };

    const toggleEditAddress = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditAddressOpen(!isEditAddressOpen);
    };

    // Show loading state while session is being loaded
    if (
        status === 'loading' ||
        isLoadingPaymentMethods ||
        isFetchAddressesLoading
    ) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loading />
            </div>
        );
    }

    return (
        <>
            <ShowProductsInBasket
                isOpen={isBasketItemsOpen}
                onToggleBasketItems={toggleBasketItems}
                cartResponse={cartResponse}
                groupedBasket={groupedBasket}
            />
            <EditOrSetAddress
                isEditAddressOpen={isEditAddressOpen}
                toggleEditAddress={toggleEditAddress}
                addresses={addresses || []}
                onSelectAddress={onSelectAddress}
                selectedAddress={selectedAddress}
            />
            {/* Main Container */}

            <PayOrder
                userData={
                    userData
                        ? userData
                        : {
                              id: 0,
                              firstName: '',
                              lastName: '',
                              email: '',
                              phone: '',
                              addresses: []
                          }
                }
                isLoadingPaymentMethods={isLoadingPaymentMethods}
                paymentMethodsError={paymentMethodsError}
                paymentMethods={paymentMethods || []}
                selectedPaymentMethod={selectedPaymentMethod}
                setSelectedPaymentMethod={setSelectedPaymentMethod}
                cartResponse={cartResponse}
                deliveryTime={deliveryTime}
                setDeliveryTime={setDeliveryTime}
                orderNote={orderNote}
                setOrderNote={setOrderNote}
                isSubmitting={isSubmitting}
                createOrder={handleCreateOrder}
                toggleBasketItems={toggleBasketItems}
                toggleEditAddress={toggleEditAddress}
                address={selectedAddress || undefined}
                deliveryType={deliveryType}
                setDeliveryType={setDeliveryType}
                scheduledDateTime={scheduledDateTime}
                setScheduledDateTime={setScheduledDateTime}
                scheduledTime={scheduledTime}
                setScheduledTime={setScheduledTime}
                orderTotal={orderTotal}
                totalSavings={totalSavings}
            />
        </>
    );
}
