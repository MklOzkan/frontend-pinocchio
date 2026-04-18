'use client';

import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { IoClose } from 'react-icons/io5';
import { MdLocalShipping, MdPhone, MdCheckCircle } from 'react-icons/md';
import { deliveryZoneService } from '@/services/deliveryZoneService';
import { DeliveryZoneResponseDto } from '@/types/delivery-zone-types';

interface DeliveryZonesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function DeliveryZonesModal({
    isOpen,
    onClose
}: DeliveryZonesModalProps) {
    const t = useTranslations('deliveryZone');
    const locale = useLocale();

    const { data: zones, isLoading } = useQuery({
        queryKey: ['active-served-zones', locale],
        queryFn: () => deliveryZoneService.getAllZonesForCustomers(locale),
        enabled: isOpen,
        staleTime: Infinity,
        gcTime: 30 * 60 * 1000, // 30 minutes
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false
    });

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleEscape);
        }
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const getZoneIcon = (zone: DeliveryZoneResponseDto) => {
        if (zone.isFree) {
            return <MdCheckCircle className="h-5 w-5 text-green-600" />;
        }
        if (zone.isEvaluable) {
            return <MdPhone className="h-5 w-5 text-burnt-umber" />;
        }
        return <MdLocalShipping className="h-5 w-5 text-light-brown" />;
    };

    const getZoneStatus = (zone: DeliveryZoneResponseDto) => {
        if (zone.isFree) {
            return (
                <span className="text-green-600 font-semibold text-sm">
                    {t('modal.freeDelivery')}
                </span>
            );
        }
        if (zone.isEvaluable) {
            return (
                <span className="text-burnt-umber font-semibold text-sm">
                    {t('modal.contactRequired')}
                </span>
            );
        }
        return (
            <span className="text-light-brown font-semibold text-sm">
                {t('modal.minOrder', {
                    amount: Number(zone.minOrderAmount).toFixed(2)
                })}
            </span>
        );
    };

    return (
        <div className="fixed inset-0 z-110 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-[90%] max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-light-brown">
                    <h2 className="text-lg font-bold text-white">
                        {t('modal.title')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-white/20 transition-colors"
                        aria-label="Close"
                    >
                        <IoClose className="h-6 w-6 text-white" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-burnt-umber" />
                        </div>
                    ) : zones && zones.length > 0 ? (
                        <div className="space-y-4">
                            {zones.map((zone) => (
                                <div
                                    key={zone.id}
                                    className="border border-gray-200 rounded-xl p-4 hover:border-light-brown transition-colors"
                                >
                                    {/* Zone Header */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            {getZoneIcon(zone)}
                                            <h3 className="font-semibold text-gray-900">
                                                {zone.zoneName}
                                            </h3>
                                        </div>
                                        {getZoneStatus(zone)}
                                    </div>

                                    {/* Zone Description */}
                                    {zone.description && (
                                        <p className="text-sm text-gray-600 mb-3">
                                            {zone.description}
                                        </p>
                                    )}

                                    {/* Postal Codes */}
                                    <div className="flex flex-wrap gap-2">
                                        {zone.addresses.map((addr, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs text-gray-700"
                                            >
                                                {addr.postalCode}{' '}
                                                {addr.cityName}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Min Order Info */}
                                    {!zone.isFree && (
                                        <div className="mt-3 pt-3 border-t border-gray-100">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-600">
                                                    {t('modal.minimumOrder')}:
                                                </span>
                                                <span className="font-bold text-burnt-umber">
                                                    CHF{' '}
                                                    {Number(
                                                        zone.minOrderAmount
                                                    ).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            {t('modal.noZones')}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="w-full py-3 rounded-full bg-light-brown text-white font-medium hover:bg-light-brown-hover transition-colors"
                    >
                        {t('modal.close')}
                    </button>
                </div>
            </div>
        </div>
    );
}
