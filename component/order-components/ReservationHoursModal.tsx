'use client';

import React, { useEffect, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { IoClose } from 'react-icons/io5';
import {
    ClosedDateResponseDto,
    DAY_NAMES,
    RestaurantSettingsResponseDto
} from '@/types/settings-types';
import {
    formatDateForDisplay,
    getBreakHoursLabel,
    isCurrentOrUpcomingClosedDate,
    RESERVATION_DAY_ORDER
} from '@/utils/reservation-availability';

interface ReservationHoursModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings?: RestaurantSettingsResponseDto;
    closedDates: ClosedDateResponseDto[];
}

export default function ReservationHoursModal({
    isOpen,
    onClose,
    settings,
    closedDates
}: ReservationHoursModalProps) {
    const rt = useTranslations('reservationPage');
    const timeT = useTranslations('timeSidebar');
    const dayT = useTranslations('timeSidebar.days');
    const locale = useLocale();

    const breakHoursLabel = getBreakHoursLabel(settings);
    const today = new Date().toISOString().split('T')[0];

    const upcomingClosedDates = useMemo(
        () =>
            closedDates
                .filter((closedDate) =>
                    isCurrentOrUpcomingClosedDate(closedDate, today)
                )
                .sort((left, right) =>
                    left.startDate.localeCompare(right.startDate)
                ),
        [closedDates, today]
    );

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

    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleEscape);
        }

        return () => {
            window.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-200 bg-light-brown px-6 py-4">
                    <h2 className="text-lg font-bold text-white">
                        {rt('hoursModalTitle')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="rounded-full p-1 transition-colors hover:bg-white/20"
                        aria-label={rt('hoursModalClose')}
                    >
                        <IoClose className="h-6 w-6 text-white" />
                    </button>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto p-6">
                    {settings && (
                        <section className="space-y-4">
                            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                                <h3 className="text-base font-semibold text-gray-900">
                                    {rt('hoursModalWeeklyHours')}
                                </h3>
                                {breakHoursLabel && (
                                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                                        {rt('hoursModalBreakHours')}:{' '}
                                        {breakHoursLabel}
                                    </span>
                                )}
                            </div>

                            <div className="space-y-2">
                                {RESERVATION_DAY_ORDER.map((dayNumber) => {
                                    const isClosed =
                                        settings.weeklyClosedDay === dayNumber;
                                    const dayKey = DAY_NAMES[dayNumber];

                                    return (
                                        <div
                                            key={dayNumber}
                                            className="flex items-start justify-between rounded-xl border border-gray-100 px-4 py-3"
                                        >
                                            <span className="font-medium text-gray-800">
                                                {dayT(dayKey)}
                                            </span>
                                            {isClosed ? (
                                                <span className="text-sm font-medium text-burnt-umber">
                                                    {timeT('closed')}
                                                </span>
                                            ) : (
                                                <div className="text-right text-sm text-gray-600">
                                                    <div>
                                                        {settings.openingTime} -{' '}
                                                        {settings.closingTime}
                                                    </div>
                                                    {breakHoursLabel && (
                                                        <div className="text-xs text-amber-700">
                                                            {rt(
                                                                'hoursModalBreakHours'
                                                            )}
                                                            : {breakHoursLabel}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {settings?.weeklyClosedDay !== undefined && (
                        <section className="rounded-2xl bg-gray-50 p-4">
                            <h3 className="text-base font-semibold text-gray-900">
                                {rt('hoursModalWeeklyClosedDay')}
                            </h3>
                            <p className="mt-2 text-sm text-gray-700">
                                {dayT(DAY_NAMES[settings.weeklyClosedDay])}
                            </p>
                        </section>
                    )}

                    <section className="space-y-4">
                        <div className="border-b border-gray-200 pb-2">
                            <h3 className="text-base font-semibold text-gray-900">
                                {rt('hoursModalSpecialClosedDates')}
                            </h3>
                        </div>

                        {upcomingClosedDates.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                                {rt('hoursModalNoSpecialClosedDates')}
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {upcomingClosedDates.map((closedDate) => {
                                    const startDate = formatDateForDisplay(
                                        closedDate.startDate,
                                        locale
                                    );
                                    const endDate = formatDateForDisplay(
                                        closedDate.endDate,
                                        locale
                                    );
                                    const dateLabel =
                                        startDate === endDate
                                            ? startDate
                                            : `${startDate} - ${endDate}`;

                                    return (
                                        <div
                                            key={closedDate.id}
                                            className="rounded-2xl border border-gray-200 px-4 py-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <span className="font-medium text-gray-900">
                                                    {dateLabel}
                                                </span>
                                                <span className="rounded-full bg-burnt-umber/10 px-3 py-1 text-xs font-medium text-burnt-umber">
                                                    {closedDate.isFullDay
                                                        ? rt(
                                                              'hoursModalFullDay'
                                                          )
                                                        : rt(
                                                              'hoursModalClosedBetween',
                                                              {
                                                                  startTime:
                                                                      closedDate.startTime ||
                                                                      '--:--',
                                                                  endTime:
                                                                      closedDate.endTime ||
                                                                      '--:--'
                                                              }
                                                          )}
                                                </span>
                                            </div>
                                            {closedDate.reason && (
                                                <p className="mt-2 text-sm text-gray-600">
                                                    {closedDate.reason}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>

                <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
                    <button
                        onClick={onClose}
                        className="w-full rounded-full bg-light-brown py-3 font-medium text-white transition-colors hover:bg-light-brown-hover"
                    >
                        {rt('hoursModalClose')}
                    </button>
                </div>
            </div>
        </div>
    );
}
