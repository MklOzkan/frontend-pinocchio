'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { TimeSlot } from '@/types/reservation-types';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import {
    buildReservationTimeSlots,
    getBreakHoursLabel,
    getReservationDateAvailability
} from '@/utils/reservation-availability';

interface ReservationTimeSelectionProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTime: (time: string) => void;
    isEndTime?: boolean;
    selectedDate: string;
    selectedTime?: string;
}

export default function ReservationTimeSelection({
    isOpen,
    onClose,
    onSelectTime,
    isEndTime,
    selectedDate,
    selectedTime
}: ReservationTimeSelectionProps) {
    const t = useTranslations();
    const rt = useTranslations('reservationPage');
    const { settings, closedDates } = useClosedDate();
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const selectedDateAvailability = getReservationDateAvailability(
        selectedDate,
        settings,
        closedDates
    );
    const breakHoursLabel = getBreakHoursLabel(settings);

    useEffect(() => {
        if (selectedDate && isOpen && settings) {
            setIsLoading(true);
            const slots = buildReservationTimeSlots(
                settings,
                selectedDate,
                closedDates
            );
            setTimeSlots(slots);
            setIsLoading(false);
            return;
        }

        setTimeSlots([]);
        setIsLoading(false);
    }, [closedDates, isOpen, selectedDate, settings]);

    const handleTimeSelect = (time: string) => {
        onSelectTime(time);
        onClose();
    };

    const handleBackdropClick = (event: React.MouseEvent) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-100 p-4"
            onClick={handleBackdropClick}
        >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {isEndTime ? t('selectEndTime') : t('selectStartTime')}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        title={t('close')}
                        aria-label={t('close')}
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {breakHoursLabel && !selectedDateAvailability.isBlocked && (
                        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            {rt('breakHoursNotice', {
                                hours: breakHoursLabel
                            })}
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B4513]"></div>
                        </div>
                    )}

                    {!isLoading && (
                        <div className="grid grid-cols-3 gap-3">
                            {timeSlots.map((slot) => (
                                <button
                                    key={slot.value}
                                    onClick={() => handleTimeSelect(slot.value)}
                                    disabled={!slot.available}
                                    className={`
                                        py-3 px-4 rounded-lg text-sm font-medium transition-all
                                        ${
                                            slot.available
                                                ? selectedTime === slot.value
                                                    ? 'bg-[#8B4513] text-white'
                                                    : 'bg-gray-100 text-gray-900 hover:bg-[#8B4513] hover:text-white'
                                                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                                        }
                                    `}
                                >
                                    {slot.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {!isLoading && timeSlots.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-600">
                                {t('noAvailableTimes')}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
