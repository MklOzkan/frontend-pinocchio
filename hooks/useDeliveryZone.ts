'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { deliveryZoneService } from '@/services/deliveryZoneService';
import { useAddresses } from '@/hooks/useAddresses';
import { DeliveryZoneCheckResult, DeliveryZoneStatus } from '@/types/delivery-zone-types';
import { AddressResponseDto } from '@/types/address-types';

interface UseDeliveryZoneProps {
    userId?: number;
    orderType: 'DELIVERY' | 'PICKUP';
    cartTotal: number;
    isLoggedIn: boolean;
}

export function useDeliveryZone({
    userId,
    orderType,
    cartTotal,
    isLoggedIn
}: UseDeliveryZoneProps): DeliveryZoneCheckResult {
    const locale = useLocale();

    // Fetch user addresses
    const { addresses, isFetchAddressesLoading } = useAddresses(userId);

    // Get default address
    const defaultAddress: AddressResponseDto | null = useMemo(() => {
        if (!addresses || addresses.length === 0) return null;
        return addresses.find((addr) => addr.isDefault) || addresses[0] || null;
    }, [addresses]);

    // Fetch zone for default address
    const {
        data: zone,
        isLoading: isZoneLoading
    } = useQuery({
        queryKey: [
            'delivery-zone',
            defaultAddress?.postalCode,
            defaultAddress?.localityName,
            locale
        ],
        queryFn: () =>
            deliveryZoneService.getZoneByPostalCode(
                defaultAddress!.postalCode,
                defaultAddress!.localityName,
                locale
            ),
        enabled:
            isLoggedIn &&
            orderType === 'DELIVERY' &&
            !!defaultAddress?.postalCode &&
            !!defaultAddress?.localityName,
        staleTime: 1000 * 60 * 30, // 30 minutes cache
        gcTime: 1000 * 60 * 60 // 1 hour garbage collection
    });

    // Get address info for display
    const addressInfo = defaultAddress
        ? { postalCode: defaultAddress.postalCode, cityName: defaultAddress.localityName }
        : null;

    // Calculate delivery zone status
    const result = useMemo((): DeliveryZoneCheckResult => {
        // Not applicable for PICKUP or not logged in
        if (orderType === 'PICKUP') {
            return {
                status: 'NOT_APPLICABLE',
                zone: null,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: true,
                message: null,
                addressInfo: null
            };
        }

        if (!isLoggedIn) {
            return {
                status: 'NOT_APPLICABLE',
                zone: null,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: true, // Will redirect to login
                message: null,
                addressInfo: null
            };
        }

        // Loading state
        if (isFetchAddressesLoading || isZoneLoading) {
            return {
                status: 'LOADING',
                zone: null,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: false,
                message: null,
                addressInfo: null
            };
        }

        // No addresses
        if (!addresses || addresses.length === 0) {
            return {
                status: 'NO_ADDRESS',
                zone: null,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: false,
                message: 'noAddress',
                addressInfo: null
            };
        }

        // Address not in any zone
        if (!zone) {
            return {
                status: 'NO_DELIVERY',
                zone: null,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: false,
                message: 'noDelivery',
                addressInfo
            };
        }

        // Free delivery zone
        if (zone.isFree) {
            return {
                status: 'FREE_DELIVERY',
                zone,
                minOrderAmount: 0,
                currentTotal: cartTotal,
                amountNeeded: 0,
                canCheckout: true,
                message: null,
                addressInfo
            };
        }

        // Evaluable zone (need to contact restaurant)
        if (zone.isEvaluable) {
            const minOrderAmount = Number(zone.minOrderAmount);
            return {
                status: 'EVALUABLE_ZONE',
                zone,
                minOrderAmount,
                currentTotal: cartTotal,
                amountNeeded: Math.max(0, minOrderAmount - cartTotal),
                canCheckout: false,
                message: 'evaluableZone',
                addressInfo
            };
        }

        // Regular zone with min order check
        const minOrderAmount = Number(zone.minOrderAmount);
        if (cartTotal < minOrderAmount) {
            return {
                status: 'MIN_ORDER_REQUIRED',
                zone,
                minOrderAmount,
                currentTotal: cartTotal,
                amountNeeded: minOrderAmount - cartTotal,
                canCheckout: false,
                message: 'minOrderRequired',
                addressInfo
            };
        }

        // Min order met
        return {
            status: 'MIN_ORDER_MET',
            zone,
            minOrderAmount,
            currentTotal: cartTotal,
            amountNeeded: 0,
            canCheckout: true,
            message: null,
            addressInfo
        };
    }, [
        orderType,
        isLoggedIn,
        isFetchAddressesLoading,
        isZoneLoading,
        addresses,
        zone,
        cartTotal,
        addressInfo
    ]);

    return result;
}
