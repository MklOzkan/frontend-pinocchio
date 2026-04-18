'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { DeliveryZoneCheckResult } from '@/types/delivery-zone-types';
import { MdInfoOutline, MdWarningAmber, MdErrorOutline, MdPhone } from 'react-icons/md';
import { IoInformationCircle } from 'react-icons/io5';
import DeliveryZonesModal from './DeliveryZonesModal';

interface DeliveryZoneWarningProps {
    zoneCheck: DeliveryZoneCheckResult;
    className?: string;
}

export default function DeliveryZoneWarning({
    zoneCheck,
    className = ''
}: DeliveryZoneWarningProps) {
    const t = useTranslations('deliveryZone');
    const router = useRouter();
    const locale = useLocale();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Don't show anything for these statuses
    if (
        zoneCheck.status === 'NOT_APPLICABLE' ||
        zoneCheck.status === 'FREE_DELIVERY' ||
        zoneCheck.status === 'MIN_ORDER_MET' ||
        zoneCheck.status === 'LOADING'
    ) {
        return null;
    }

    const getIcon = () => {
        switch (zoneCheck.status) {
            case 'NO_ADDRESS':
                return <MdInfoOutline className="h-5 w-5 flex-shrink-0 text-burnt-umber" />;
            case 'NO_DELIVERY':
                return <MdErrorOutline className="h-5 w-5 flex-shrink-0 text-burnt-umber" />;
            case 'EVALUABLE_ZONE':
                return <MdPhone className="h-5 w-5 flex-shrink-0 text-burnt-umber" />;
            case 'MIN_ORDER_REQUIRED':
                return <MdWarningAmber className="h-5 w-5 flex-shrink-0 text-burnt-umber" />;
            default:
                return <MdInfoOutline className="h-5 w-5 flex-shrink-0 text-burnt-umber" />;
        }
    };

    const getAddressLabel = () => {
        if (!zoneCheck.addressInfo) return '';
        return `${zoneCheck.addressInfo.postalCode} ${zoneCheck.addressInfo.cityName}`;
    };

    const getMessage = () => {
        const addressLabel = getAddressLabel();

        switch (zoneCheck.status) {
            case 'NO_ADDRESS':
                return t('noAddressMessage');
            case 'NO_DELIVERY':
                return t('evaluableZoneMessage', { address: addressLabel });
            case 'EVALUABLE_ZONE':
                return t('evaluableZoneMessage', {
                    address: addressLabel
                });
            case 'MIN_ORDER_REQUIRED':
                return t('minOrderMessage', {
                    address: addressLabel,
                    minAmount: zoneCheck.minOrderAmount.toFixed(2),
                    amountNeeded: zoneCheck.amountNeeded.toFixed(2)
                });
            default:
                return null;
        }
    };

    const message = getMessage();
    if (!message) return null;

    return (
        <>
            <div
                className={`flex flex-col gap-2 p-3 rounded-lg bg-light-brown text-white ${className}`}
            >
                <div className="flex items-center gap-3">
                    {getIcon()}
                    <p className="flex-1 text-sm font-medium leading-snug">
                        {message}
                    </p>
                </div>
                <div className="flex justify-between items-center gap-4">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="self-end text-xs font-semibold text-burnt-umber underline underline-offset-2 hover:text-white transition-colors"
                        aria-label={t('modal.viewZones')}
                        title={t('modal.viewZones')}
                    >
                        <IoInformationCircle className="h-6 w-6 text-burnt-umber" />
                    </button>
                    <button
                        onClick={() =>
                            router.push(
                                `/${locale}/service/dashboard/user-dashboard/address`
                            )
                        }
                        className="self-end text-xs font-semibold text-burnt-umber underline underline-offset-2 hover:text-white transition-colors"
                    >
                        {t('goToAddresses')}
                    </button>
                </div>
            </div>

            <DeliveryZonesModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </>
    );
}
