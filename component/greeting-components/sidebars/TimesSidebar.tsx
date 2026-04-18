import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { IoClose } from 'react-icons/io5';
import { MdOutlineAccessTime } from 'react-icons/md';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';
import { FiPhone } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { settingService } from '@/services/settingService';
import { RestaurantSettingsResponseDto, DAY_NAMES } from '@/types/settings-types';

interface TimesSidebarProps {
    isOpen: boolean;
    onToggleSidebar: (e: React.MouseEvent) => void;
}

// Days of week: 0=Sunday, 1=Monday, ..., 6=Saturday
const ORDERED_DAYS = [1, 2, 3, 4, 5, 6, 0]; // Monday to Sunday

export default function TimesSidebar({
    isOpen,
    onToggleSidebar
}: TimesSidebarProps) {
    const t = useTranslations('timeSidebar');
    const { info } = useRestaurantInfo();

    const { data: restaurantSettings } = useQuery<RestaurantSettingsResponseDto>(
        {
            queryKey: ['restaurantSettings'],
            queryFn: () => settingService.getRestaurantSettings(),
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false
        }
    );

    // Build formatted hours string from DB settings
    const getHoursDisplay = () => {
        if (!restaurantSettings) return '';
        const { openingTime, closingTime, hasBreakTime, breakStartTime, breakEndTime } = restaurantSettings;
        if (hasBreakTime && breakStartTime && breakEndTime) {
            return `${openingTime}–${breakStartTime}\n${breakEndTime}–${closingTime}`;
        }
        return `${openingTime}–${closingTime}`;
    };

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // ✅ Handle backdrop click
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onToggleSidebar(e);
        }
    };

    // Handle call phone
    const handlePhoneCall = (phone: string) => {
        window.location.href = `tel:${phone}`;
    };

    return (
        <>
            {/* ✅ Backdrop overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-100 transition-opacity duration-300"
                    onClick={handleBackdropClick}
                />
            )}

            {/* ✅ Sidebar with proper z-index */}
            <aside
                className={`fixed top-2 w-80 h-[calc(100dvh-20px)] bg-white transform ${
                    isOpen ? 'translate-x-0 left-2' : '-translate-x-full left-0'
                } transition-transform duration-800 ease-in-out z-110 rounded-xl overflow-hidden flex flex-col`}
            >
                {/* Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-2 md:p-4 border-b border-gray-200 bg-light-brown text-white rounded-t-xl">
                    <div className="flex items-center gap-3">
                        <MdOutlineAccessTime size={24} />
                        <h2 className="text-md md:text-xl font-bold">
                            {t('openingTimes')}
                        </h2>
                    </div>
                    <button
                        type="button"
                        title="Close Sidebar"
                        onClick={onToggleSidebar}
                        className="p-2 hover:bg-amber-700 rounded-full transition-colors"
                        aria-label="Close sidebar"
                    >
                        {}
                        <IoClose size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6">
                    <div className="space-y-2 md:space-y-4">
                        {/* Opening hours */}
                        <div>
                            <div className="flex w-full  mb-6 items-center w-full justify-center border-b-2 border-light-brown py-2 rounded-xl shadow-xs shadow-light-brown">
                                <h3 className="text-sm md:text-md font-semibold text-gray-800 text-center ">
                                    {t('restauranthours')}
                                </h3>
                            </div>
                            <div className="space-y-2">
                                {ORDERED_DAYS.map((dayNum, index) => {
                                    const dayKey = DAY_NAMES[dayNum]; // 'monday', 'tuesday', etc.
                                    const isClosed = restaurantSettings?.weeklyClosedDay === dayNum;
                                    const isLast = index === ORDERED_DAYS.length - 1;

                                    return (
                                        <div key={dayNum} className={`flex justify-between items-center py-2 ${!isLast ? 'border-b border-gray-100' : ''}`}>
                                            <span className="font-medium text-gray-700 text-sm md:text-base">
                                                {t(`days.${dayKey}`)}
                                            </span>
                                            {isClosed ? (
                                                <span className="text-burnt-umber text-sm md:text-base">
                                                    {t('closed')}
                                                </span>
                                            ) : (
                                                <span className="text-gray-600 text-sm md:text-base whitespace-pre-line text-right">
                                                    {getHoursDisplay()}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Additional info */}
                        <div className="w-full mb-2 md:mt-6 p-4 bg-light-brown rounded-lg text-white">
                            <h4 className="text-md md:text-base font-semibold mb-2">
                                {t('note')}
                            </h4>
                            <p className="text-xs md:text-sm">
                                {t('message1')}
                            </p>
                        </div>

                        {/* Contact info */}
                        {info.phone && (
                            <div className="mt-2 md:mt-6 pt-4 border-t border-gray-200">
                                {/* Phone */}
                                <div className="flex gap-4">
                                    <div
                                        onClick={() =>
                                            handlePhoneCall(info.phone)
                                        }
                                        className="flex-shrink-0 w-10 h-10 bg-light-brown rounded-full flex items-center justify-center"
                                    >
                                        <FiPhone
                                            className="text-white "
                                            size={16}
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p>{t('forReservationCall')}</p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handlePhoneCall(info.phone)
                                            }
                                            className="text-black hover:text-green-600 font-medium transition-colors"
                                        >
                                            {info.phone}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
}
