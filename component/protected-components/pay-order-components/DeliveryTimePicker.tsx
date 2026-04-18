import React, { useState, useMemo } from 'react';
import '@/styles/custom.module.scss';
import { useTranslations } from 'next-intl';
import { useSettings } from '@/hooks/useSettings';

interface DeliveryTimePickerProps {
    onSave: (date: Date, time: string) => void;
    onCancel: () => void;
}

export default function DeliveryTimePicker({
    onSave,
    onCancel
}: DeliveryTimePickerProps) {
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedHour, setSelectedHour] = useState<string>('');
    const [selectedMinute, setSelectedMinute] = useState<string>('');
    const [closedDayError, setClosedDayError] = useState<boolean>(false);
    const t = useTranslations('DeliveryTimePicker');

    const { settings } = useSettings();

    // Parse opening/closing hours from settings
    const openingTime = settings?.openingTime ?? '11:00';
    const closingTime = settings?.closingTime ?? '22:00';
    const openingHour = parseInt(openingTime.split(':')[0]);
    const openingMinute = parseInt(openingTime.split(':')[1]);
    const closingHour = parseInt(closingTime.split(':')[0]);
    const closingMinute = parseInt(closingTime.split(':')[1]);
    const weeklyClosedDay = settings?.weeklyClosedDay;
    const advanceOrderDays = settings?.advanceOrderDays ?? 30;
    const allowSameDayOrder = settings?.allowSameDayOrder ?? true;
    const minOrderAdvanceMinutes = settings?.minOrderAdvanceMinutes ?? 120;
    const laterPlannedMinAfterOpening =
        settings?.laterPlannedMinAfterOpeningMinutes ?? 45;

    // Break time settings
    const hasBreakTime = settings?.hasBreakTime ?? false;
    const breakStartTime = settings?.breakStartTime;
    const breakEndTime = settings?.breakEndTime;
    const breakStartHour = breakStartTime
        ? parseInt(breakStartTime.split(':')[0])
        : 0;
    const breakStartMinute = breakStartTime
        ? parseInt(breakStartTime.split(':')[1])
        : 0;
    const breakEndHour = breakEndTime
        ? parseInt(breakEndTime.split(':')[0])
        : 0;
    const breakEndMinute = breakEndTime
        ? parseInt(breakEndTime.split(':')[1])
        : 0;

    // Calculate earliest allowed time after opening (opening + laterPlannedMinAfterOpening)
    const earliestAfterOpening = useMemo(() => {
        const totalMin =
            openingHour * 60 + openingMinute + laterPlannedMinAfterOpening;
        return { hour: Math.floor(totalMin / 60), minute: totalMin % 60 };
    }, [openingHour, openingMinute, laterPlannedMinAfterOpening]);

    // Calculate earliest allowed time after break end
    const earliestAfterBreak = useMemo(() => {
        if (!hasBreakTime || !breakEndTime) return null;
        const totalMin =
            breakEndHour * 60 + breakEndMinute + laterPlannedMinAfterOpening;
        return { hour: Math.floor(totalMin / 60), minute: totalMin % 60 };
    }, [
        hasBreakTime,
        breakEndTime,
        breakEndHour,
        breakEndMinute,
        laterPlannedMinAfterOpening
    ]);

    // Get min and max dates for input
    const { minDate, maxDate } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // If same day not allowed, start from tomorrow
        const start = new Date(today);
        if (!allowSameDayOrder) {
            start.setDate(start.getDate() + 1);
        }

        const max = new Date(today);
        max.setDate(today.getDate() + advanceOrderDays);

        const toLocalDate = (d: Date) => {
            const y = d.getFullYear();
            const mo = String(d.getMonth() + 1).padStart(2, '0');
            const da = String(d.getDate()).padStart(2, '0');
            return `${y}-${mo}-${da}`;
        };
        return {
            minDate: toLocalDate(start),
            maxDate: toLocalDate(max)
        };
    }, [advanceOrderDays, allowSameDayOrder]);

    // Handle date change with closed day validation
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const dateValue = e.target.value;
        if (!dateValue) {
            setSelectedDate(null);
            setClosedDayError(false);
            return;
        }

        const [year, month, day] = dateValue.split('-').map(Number);
        const date = new Date(year, month - 1, day);

        const isClosedDay =
            weeklyClosedDay !== undefined &&
            weeklyClosedDay !== null &&
            date.getDay() === weeklyClosedDay;

        if (isClosedDay) {
            setClosedDayError(true);
            setSelectedDate(null);
        } else {
            setClosedDayError(false);
            setSelectedDate(date);
        }

        // Reset time when date changes
        setSelectedHour('');
        setSelectedMinute('');
    };

    // Check if selected date is today
    const isToday = useMemo(() => {
        if (!selectedDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sel = new Date(selectedDate);
        sel.setHours(0, 0, 0, 0);
        return sel.getTime() === today.getTime();
    }, [selectedDate]);

    // Check if an hour is within break time
    const isHourInBreak = (h: number): boolean => {
        if (!hasBreakTime || !breakStartTime || !breakEndTime) return false;
        // Hour is fully in break if it starts at or after break start and before break end
        return h >= breakStartHour && h < breakEndHour;
    };

    // Check if a specific time (hour:minute) is allowed for later-planned
    const isTimeAllowed = (h: number, m: number): boolean => {
        const totalMin = h * 60 + m;
        const closingTotalMin = closingHour * 60 + closingMinute;

        // Can't be after closing
        if (totalMin > closingTotalMin) return false;

        // Check break time - can't be during break
        if (hasBreakTime && breakStartTime && breakEndTime) {
            const breakStartTotal = breakStartHour * 60 + breakStartMinute;
            const breakEndTotal = breakEndHour * 60 + breakEndMinute;
            if (totalMin >= breakStartTotal && totalMin < breakEndTotal)
                return false;
        }

        // Before break (or no break): must be >= earliestAfterOpening
        if (
            !hasBreakTime ||
            !breakStartTime ||
            totalMin < breakStartHour * 60 + breakStartMinute
        ) {
            const earliestTotal =
                earliestAfterOpening.hour * 60 + earliestAfterOpening.minute;
            if (totalMin < earliestTotal) return false;
        }

        // After break: must be >= earliestAfterBreak
        if (hasBreakTime && breakEndTime && earliestAfterBreak) {
            const breakEndTotal = breakEndHour * 60 + breakEndMinute;
            const earliestAfterBreakTotal =
                earliestAfterBreak.hour * 60 + earliestAfterBreak.minute;
            if (totalMin >= breakEndTotal && totalMin < earliestAfterBreakTotal)
                return false;
        }

        return true;
    };

    // Generate available hours based on settings, break time, and min-after-opening
    const availableHours = useMemo(() => {
        const hours: string[] = [];

        for (let h = openingHour; h <= closingHour; h++) {
            // Skip hours fully in break
            if (isHourInBreak(h)) continue;

            // Check if at least one minute in this hour is valid
            const hasValidMinute = [
                0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55
            ].some((m) => isTimeAllowed(h, m));
            if (!hasValidMinute) continue;

            // Same-day advance check
            if (isToday && allowSameDayOrder) {
                const now = new Date();
                const minTime = new Date(
                    now.getTime() + minOrderAdvanceMinutes * 60 * 1000
                );
                const minHour = minTime.getHours();
                // Only skip if ALL minutes in this hour are before minTime
                if (h < minHour) continue;
            }

            hours.push(h.toString().padStart(2, '0'));
        }
        return hours;
    }, [
        openingHour,
        closingHour,
        isToday,
        allowSameDayOrder,
        minOrderAdvanceMinutes,
        hasBreakTime,
        breakStartHour,
        breakEndHour,
        earliestAfterOpening,
        earliestAfterBreak
    ]);

    // Generate available minutes, filtered for break time + min-after-opening + same-day advance
    const availableMinutes = useMemo(() => {
        const allMinutes = [
            '00',
            '05',
            '10',
            '15',
            '20',
            '25',
            '30',
            '35',
            '40',
            '45',
            '50',
            '55'
        ];

        if (!selectedHour) return allMinutes;

        const hour = parseInt(selectedHour);

        return allMinutes.filter((m) => {
            const minute = parseInt(m);

            // Check if time is allowed (break, min-after-opening, closing)
            if (!isTimeAllowed(hour, minute)) return false;

            // Same-day advance check
            if (isToday && allowSameDayOrder) {
                const now = new Date();
                const minTime = new Date(
                    now.getTime() + minOrderAdvanceMinutes * 60 * 1000
                );
                const minHour = minTime.getHours();
                const minMinute = minTime.getMinutes();
                if (hour === minHour && minute < minMinute) return false;
                if (hour < minHour) return false;
            }

            return true;
        });
    }, [
        selectedHour,
        isToday,
        allowSameDayOrder,
        minOrderAdvanceMinutes,
        hasBreakTime,
        earliestAfterOpening,
        earliestAfterBreak
    ]);

    const getDateInputValue = () => {
        if (!selectedDate) return '';

        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    return (
        <div className="mt-4 p-2 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
            {/* Closed Day Error Message */}
            {closedDayError && (
                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                    <strong>{t('notice')}:</strong> {t('mondayIsClosed')}{' '}
                    {t('selectAnotherDay')}
                </div>
            )}

            {/* Same Day Not Allowed Info */}
            {!allowSameDayOrder && (
                <div className="p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm">
                    {t('sameDayNotAllowed')}
                </div>
            )}

            {/* Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Date Selection */}
                <div>
                    <input
                        type="date"
                        id="delivery-date"
                        min={minDate}
                        max={maxDate}
                        value={selectedDate ? getDateInputValue() : ''}
                        onChange={handleDateChange}
                        aria-label="Select Date"
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:border-golden-brown date-picker"
                    />
                </div>

                {/* Hour Selection */}
                <div>
                    <select
                        id="delivery-hour"
                        value={selectedHour}
                        onChange={(e) => setSelectedHour(e.target.value)}
                        aria-label="Select Hour"
                        disabled={!selectedDate}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:border-golden-brown appearance-none disabled:opacity-50"
                    >
                        <option value="">{t('hour')}</option>
                        {availableHours.map((hour) => (
                            <option key={hour} value={hour}>
                                {hour}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Minute Selection */}
                <div>
                    <select
                        id="delivery-minute"
                        value={selectedMinute}
                        aria-label="Select Minute"
                        onChange={(e) => {
                            const min = e.target.value;
                            setSelectedMinute(min);
                            if (selectedDate && selectedHour && min) {
                                const scheduledDateTime = new Date(
                                    selectedDate
                                );
                                scheduledDateTime.setHours(
                                    parseInt(selectedHour),
                                    parseInt(min),
                                    0,
                                    0
                                );
                                onSave(
                                    scheduledDateTime,
                                    `${selectedHour}:${min}`
                                );
                            }
                        }}
                        disabled={!selectedDate || !selectedHour}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-golden-brown focus:border-golden-brown appearance-none disabled:opacity-50"
                    >
                        <option value="">{t('minutes')}</option>
                        {availableMinutes.map((minute) => (
                            <option key={minute} value={minute}>
                                {minute}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Info Text */}
            <p className="text-xs text-gray-600 text-center">
                {t('openingHours')}: {openingTime} - {closingTime}
                {hasBreakTime && breakStartTime && breakEndTime && (
                    <>
                        {' '}
                        ({t('break')}: {breakStartTime.substring(0, 5)} -{' '}
                        {breakEndTime.substring(0, 5)})
                    </>
                )}
            </p>
        </div>
    );
}
