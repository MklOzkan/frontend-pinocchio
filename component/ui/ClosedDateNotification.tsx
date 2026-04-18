'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { IoClose, IoTimeOutline, IoCalendarOutline, IoRestaurantOutline } from 'react-icons/io5';
import { MdOutlineEventBusy, MdOutlineCoffee } from 'react-icons/md';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import { ClosedNotificationType } from '@/types/settings-types';

export default function ClosedDateNotification() {
    const t = useTranslations('closedNotification');
    const tDays = useTranslations();
    const {
        closedStatus,
        isLoading,
        isNotificationDismissed,
        dismissNotification,
        settings
    } = useClosedDate();

    const [isVisible, setIsVisible] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    // Show notification with animation when status changes
    useEffect(() => {
        if (!isLoading && closedStatus.type && !isNotificationDismissed) {
            // Small delay for animation
            const timer = setTimeout(() => {
                setIsVisible(true);
                setIsAnimating(true);
            }, 100);
            return () => clearTimeout(timer);
        } else {
            setIsVisible(false);
            setIsAnimating(false);
        }
    }, [isLoading, closedStatus.type, isNotificationDismissed]);

    // Handle close with animation
    const handleClose = () => {
        setIsAnimating(false);
        setTimeout(() => {
            setIsVisible(false);
            dismissNotification();
        }, 300);
    };

    // Don't render if loading, no status, or dismissed
    if (isLoading || !closedStatus.type || isNotificationDismissed || !isVisible) {
        return null;
    }

    // Get icon based on notification type
    const getIcon = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
                return <IoCalendarOutline className="w-6 h-6" />;
            case ClosedNotificationType.SPECIAL_CLOSED:
                return <MdOutlineEventBusy className="w-6 h-6" />;
            case ClosedNotificationType.BREAK_TIME:
                return <MdOutlineCoffee className="w-6 h-6" />;
            case ClosedNotificationType.OUTSIDE_HOURS:
                return <IoTimeOutline className="w-6 h-6" />;
            case ClosedNotificationType.ORDER_CUTOFF:
                return <IoRestaurantOutline className="w-6 h-6" />;
            default:
                return <IoTimeOutline className="w-6 h-6" />;
        }
    };

    // Get background gradient based on notification type
    const getBackgroundStyle = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
            case ClosedNotificationType.SPECIAL_CLOSED:
                return 'bg-gradient-to-r from-red-600 via-red-500 to-orange-500';
            case ClosedNotificationType.BREAK_TIME:
                return 'bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500';
            case ClosedNotificationType.OUTSIDE_HOURS:
                return 'bg-gradient-to-r from-slate-700 via-slate-600 to-slate-500';
            case ClosedNotificationType.ORDER_CUTOFF:
                return 'bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500';
            default:
                return 'bg-gradient-to-r from-gray-700 via-gray-600 to-gray-500';
        }
    };

    // Get title based on notification type
    const getTitle = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
                return t('weeklyClosedTitle');
            case ClosedNotificationType.SPECIAL_CLOSED:
                return t('specialClosedTitle');
            case ClosedNotificationType.BREAK_TIME:
                return t('breakTimeTitle');
            case ClosedNotificationType.OUTSIDE_HOURS:
                return t('outsideHoursTitle');
            case ClosedNotificationType.ORDER_CUTOFF:
                return t('orderCutoffTitle');
            default:
                return t('closedTitle');
        }
    };

    // Get message based on notification type
    const getMessage = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
                const dayName = closedStatus.reason
                    ? tDays(closedStatus.reason)
                    : '';
                return t('weeklyClosedMessage', { day: dayName });

            case ClosedNotificationType.SPECIAL_CLOSED:
                return t('specialClosedMessage', {
                    reason: closedStatus.reason || t('specialEvent')
                });

            case ClosedNotificationType.BREAK_TIME:
                return t('breakTimeMessage', {
                    time: closedStatus.nextOpenTime || closedStatus.reason || ''
                });

            case ClosedNotificationType.OUTSIDE_HOURS:
                if (closedStatus.canReserve) {
                    return t('outsideHoursCanReserveMessage', {
                        hours: closedStatus.reason || ''
                    });
                }
                return t('outsideHoursMessage', {
                    hours: closedStatus.reason || ''
                });

            case ClosedNotificationType.ORDER_CUTOFF:
                return t('orderCutoffMessage', {
                    time: closedStatus.reason || ''
                });

            default:
                return t('closedMessage');
        }
    };

    // Get sub-message for what's available
    const getSubMessage = () => {
        if (closedStatus.type === ClosedNotificationType.ORDER_CUTOFF) {
            return t('reservationStillAvailable');
        }

        if (
            closedStatus.type === ClosedNotificationType.OUTSIDE_HOURS &&
            closedStatus.canReserve
        ) {
            return t('reservationAvailableFrom', {
                time: settings?.openingTime || ''
            });
        }

        return null;
    };

    const subMessage = getSubMessage();

    // Get accent color based on notification type
    const getAccentColor = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
            case ClosedNotificationType.SPECIAL_CLOSED:
                return 'text-red-500';
            case ClosedNotificationType.BREAK_TIME:
                return 'text-amber-500';
            case ClosedNotificationType.OUTSIDE_HOURS:
                return 'text-slate-500';
            case ClosedNotificationType.ORDER_CUTOFF:
                return 'text-orange-500';
            default:
                return 'text-gray-500';
        }
    };

    const getIconBg = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
            case ClosedNotificationType.SPECIAL_CLOSED:
                return 'bg-red-50';
            case ClosedNotificationType.BREAK_TIME:
                return 'bg-amber-50';
            case ClosedNotificationType.OUTSIDE_HOURS:
                return 'bg-slate-100';
            case ClosedNotificationType.ORDER_CUTOFF:
                return 'bg-orange-50';
            default:
                return 'bg-gray-50';
        }
    };

    const getTopBorderColor = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
            case ClosedNotificationType.SPECIAL_CLOSED:
                return 'bg-gradient-to-r from-red-500 to-orange-400';
            case ClosedNotificationType.BREAK_TIME:
                return 'bg-gradient-to-r from-amber-500 to-yellow-400';
            case ClosedNotificationType.OUTSIDE_HOURS:
                return 'bg-gradient-to-r from-slate-600 to-slate-400';
            case ClosedNotificationType.ORDER_CUTOFF:
                return 'bg-gradient-to-r from-orange-500 to-amber-400';
            default:
                return 'bg-gradient-to-r from-gray-600 to-gray-400';
        }
    };

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ease-out ${
                isAnimating ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
        >
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
                    isAnimating ? 'opacity-100' : 'opacity-0'
                }`}
                onClick={handleClose}
            />

            {/* Modal Card */}
            <div
                className={`relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 ease-out ${
                    isAnimating ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                }`}
            >
                {/* Top accent bar */}
                <div className={`h-1.5 ${getTopBorderColor()}`} />

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-full transition-colors duration-200 group"
                    aria-label={t('close')}
                    title={t('close')}
                >
                    <IoClose className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </button>

                {/* Content */}
                <div className="px-6 pt-6 pb-6 flex flex-col items-center text-center">
                    {/* Icon */}
                    <div className={`${getIconBg()} p-4 rounded-full mb-4`}>
                        <span className={`${getAccentColor()} [&>svg]:w-7 [&>svg]:h-7`}>
                            {getIcon()}
                        </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-gray-900 font-semibold text-lg sm:text-xl mb-2">
                        {getTitle()}
                    </h3>

                    {/* Message */}
                    <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-3">
                        {getMessage()}
                    </p>

                    {/* Sub-message badge */}
                    {subMessage && (
                        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-xs sm:text-sm font-medium px-4 py-2 rounded-full">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            {subMessage}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
