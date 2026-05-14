'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { TimeSlot } from '@/types/reservation-types';
import { useClosedDate } from '@/contexts/ClosedDateContext';

interface TimeSelectionProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTime: (time: string) => void;
    isEndTime?: boolean;
    selectedDate: string;
    selectedTime?: string;
}

function generateTimeSlots(
    openingTime: string,
    closingTime: string,
    interval: number,
    hasBreakTime: boolean,
    breakStartTime?: string,
    breakEndTime?: string
): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const [openH, openM] = openingTime.split(':').map(Number);
    const [closeH, closeM] = closingTime.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    let breakStartMinutes = 0;
    let breakEndMinutes = 0;
    if (hasBreakTime && breakStartTime && breakEndTime) {
        const [breakStartHour, breakStartMinute] = breakStartTime
            .split(':')
            .map(Number);
        const [breakEndHour, breakEndMinute] = breakEndTime
            .split(':')
            .map(Number);
        breakStartMinutes = breakStartHour * 60 + breakStartMinute;
        breakEndMinutes = breakEndHour * 60 + breakEndMinute;
    }

    for (
        let minutes = openMinutes;
        minutes <= closeMinutes;
        minutes += interval
    ) {
        const hours = Math.floor(minutes / 60);
        const remainder = minutes % 60;
        const timeStr = `${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
        const inBreak =
            hasBreakTime && breakStartTime && breakEndTime
                ? minutes >= breakStartMinutes && minutes < breakEndMinutes
                : false;

        slots.push({
            value: timeStr,
            label: timeStr,
            available: !inBreak
        });
    }

    return slots;
}

export default function TimeSelection({
    isOpen,
    onClose,
    onSelectTime,
    isEndTime,
    selectedDate,
    selectedTime
}: TimeSelectionProps) {
    const t = useTranslations();
    const { settings } = useClosedDate();
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (selectedDate && isOpen && settings) {
            setIsLoading(true);
            const slots = generateTimeSlots(
                settings.openingTime,
                settings.closingTime,
                settings.timeSlotInterval || 30,
                settings.hasBreakTime,
                settings.breakStartTime,
                settings.breakEndTime
            );
            setTimeSlots(slots);
            setIsLoading(false);
        }
    }, [isOpen, selectedDate, settings]);

    const handleTimeSelect = (time: string) => {
        onSelectTime(time);
        onClose();
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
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
                {/* Header */}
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
