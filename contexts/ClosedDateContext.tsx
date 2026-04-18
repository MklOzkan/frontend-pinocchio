'use client';

import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    ReactNode
} from 'react';
import { useSettings } from '@/hooks/useSettings';
import {
    RestaurantSettingsResponseDto,
    ClosedDateResponseDto,
    ClosedStatus,
    ClosedNotificationType,
    DAY_NAMES
} from '@/types/settings-types';

// Storage keys
const NOTIFICATION_DISMISSED_KEY = 'closedNotificationDismissed';
const NOTIFICATION_DISMISSED_DATE_KEY = 'closedNotificationDismissedDate';

// Helper to get today's date in YYYY-MM-DD format
const getTodayDateString = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

// Helper to get current time in HH:MM format
const getCurrentTimeString = (): string => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

// Helper to compare times (returns -1, 0, or 1)
const compareTime = (time1: string, time2: string): number => {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    const minutes1 = h1 * 60 + m1;
    const minutes2 = h2 * 60 + m2;
    if (minutes1 < minutes2) return -1;
    if (minutes1 > minutes2) return 1;
    return 0;
};

// Helper to subtract minutes from a time string
const subtractMinutes = (time: string, minutes: number): string => {
    const [h, m] = time.split(':').map(Number);
    const totalMinutes = h * 60 + m - minutes;
    const newH = Math.floor(totalMinutes / 60);
    const newM = totalMinutes % 60;
    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
};

// Check if today falls within a closed date range
const isDateInRange = (startDate: string, endDate: string): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    return today >= start && today <= end;
};

// Context type definition
interface ClosedDateContextType {
    // Data
    settings: RestaurantSettingsResponseDto | undefined;
    closedDates: ClosedDateResponseDto[];
    todayClosedDate: ClosedDateResponseDto | null;

    // Status
    isTodayClosed: boolean;
    closedStatus: ClosedStatus;

    // Loading states
    isLoading: boolean;

    // Notification state
    isNotificationDismissed: boolean;
    dismissNotification: () => void;

    // Utility functions
    isDateClosed: (date: string) => boolean;
    getDayName: (dayNumber: number) => string;
}

// Default context value
const defaultContextValue: ClosedDateContextType = {
    settings: undefined,
    closedDates: [],
    todayClosedDate: null,
    isTodayClosed: false,
    closedStatus: {
        isClosed: false,
        type: null,
        reason: null,
        canOrder: true,
        canReserve: true
    },
    isLoading: true,
    isNotificationDismissed: false,
    dismissNotification: () => {},
    isDateClosed: () => false,
    getDayName: () => ''
};

// Create context
const ClosedDateContext = createContext<ClosedDateContextType>(defaultContextValue);

// Provider props
interface ClosedDateProviderProps {
    children: ReactNode;
}

export function ClosedDateProvider({ children }: ClosedDateProviderProps) {
    const [isNotificationDismissed, setIsNotificationDismissed] = useState(false);

    const {
        settings,
        isSettingLoading,
        fetchedClosedDates,
        isClosedDatesLoading,
        fetchedClosedDateByDate,
        isClosedDateByDateLoading
    } = useSettings();

    // Check if notification was dismissed today
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const dismissedDate = localStorage.getItem(NOTIFICATION_DISMISSED_DATE_KEY);
            const isDismissed = localStorage.getItem(NOTIFICATION_DISMISSED_KEY);
            const today = getTodayDateString();

            if (isDismissed === 'true' && dismissedDate === today) {
                setIsNotificationDismissed(true);
            } else {
                // Clear old dismissal if it's a new day
                localStorage.removeItem(NOTIFICATION_DISMISSED_KEY);
                localStorage.removeItem(NOTIFICATION_DISMISSED_DATE_KEY);
                setIsNotificationDismissed(false);
            }
        }
    }, []);

    // Calculate closed status
    const closedStatus = useMemo((): ClosedStatus => {
        if (!settings) {
            return {
                isClosed: false,
                type: null,
                reason: null,
                canOrder: true,
                canReserve: true
            };
        }

        const now = new Date();
        const currentDay = now.getDay();
        const currentTime = getCurrentTimeString();

        // 1. Check weekly closed day
        if (settings.weeklyClosedDay !== undefined && currentDay === settings.weeklyClosedDay) {
            return {
                isClosed: true,
                type: ClosedNotificationType.WEEKLY_CLOSED,
                reason: DAY_NAMES[settings.weeklyClosedDay],
                canOrder: false,
                canReserve: false
            };
        }

        // 2. Check special closed date from API (by date)
        if (fetchedClosedDateByDate && fetchedClosedDateByDate.isFullDay) {
            return {
                isClosed: true,
                type: ClosedNotificationType.SPECIAL_CLOSED,
                reason: fetchedClosedDateByDate.reason || null,
                canOrder: false,
                canReserve: false
            };
        }

        // 3. Check from closedDates array
        const todayClosedFromArray = fetchedClosedDates?.find(
            (cd) => isDateInRange(cd.startDate, cd.endDate) && cd.isFullDay
        );
        if (todayClosedFromArray) {
            return {
                isClosed: true,
                type: ClosedNotificationType.SPECIAL_CLOSED,
                reason: todayClosedFromArray.reason || null,
                canOrder: false,
                canReserve: false
            };
        }

        // 4. Check break time
        if (settings.hasBreakTime && settings.breakStartTime && settings.breakEndTime) {
            const isInBreak =
                compareTime(currentTime, settings.breakStartTime) >= 0 &&
                compareTime(currentTime, settings.breakEndTime) < 0;

            if (isInBreak) {
                return {
                    isClosed: true,
                    type: ClosedNotificationType.BREAK_TIME,
                    reason: settings.breakEndTime,
                    canOrder: false,
                    canReserve: true,
                    nextOpenTime: settings.breakEndTime
                };
            }
        }

        // 5. Check if outside working hours
        const isBeforeOpening = compareTime(currentTime, settings.openingTime) < 0;
        const isAfterClosing = compareTime(currentTime, settings.closingTime) >= 0;

        if (isBeforeOpening || isAfterClosing) {
            // Reservation exception: can reserve minAdvanceHours before opening
            let canReserve = false;
            if (isBeforeOpening && settings.minAdvanceHours) {
                // Calculate if we're within reservation window
                const reservationStartTime = subtractMinutes(settings.openingTime, settings.minAdvanceHours * 60);
                canReserve = compareTime(currentTime, reservationStartTime) >= 0;
            }

            return {
                isClosed: true,
                type: ClosedNotificationType.OUTSIDE_HOURS,
                reason: `${settings.openingTime} - ${settings.closingTime}`,
                canOrder: false,
                canReserve,
                nextOpenTime: isBeforeOpening ? settings.openingTime : undefined
            };
        }

        // 6. Check order cutoff time (X minutes before closing, from DB)
        const orderCutoffMinutes = settings.orderCutoffMinutes ?? 60;
        const cutoffTime = subtractMinutes(settings.closingTime, orderCutoffMinutes);

        if (compareTime(currentTime, cutoffTime) >= 0) {
            return {
                isClosed: false,
                type: ClosedNotificationType.ORDER_CUTOFF,
                reason: cutoffTime,
                canOrder: false,
                canReserve: true
            };
        }

        // Everything is open
        return {
            isClosed: false,
            type: null,
            reason: null,
            canOrder: true,
            canReserve: true
        };
    }, [settings, fetchedClosedDateByDate, fetchedClosedDates]);

    // Get today's closed date if any
    const todayClosedDate = useMemo(() => {
        if (fetchedClosedDateByDate) {
            return fetchedClosedDateByDate;
        }
        return fetchedClosedDates?.find((cd) => isDateInRange(cd.startDate, cd.endDate)) || null;
    }, [fetchedClosedDateByDate, fetchedClosedDates]);

    // Dismiss notification
    const dismissNotification = useCallback(() => {
        if (typeof window !== 'undefined') {
            const today = getTodayDateString();
            localStorage.setItem(NOTIFICATION_DISMISSED_KEY, 'true');
            localStorage.setItem(NOTIFICATION_DISMISSED_DATE_KEY, today);
            setIsNotificationDismissed(true);
        }
    }, []);

    // Check if a specific date is closed
    const isDateClosed = useCallback(
        (date: string): boolean => {
            if (!settings) return false;

            // Check if it's a weekly closed day
            const checkDate = new Date(date);
            if (settings.weeklyClosedDay !== undefined && checkDate.getDay() === settings.weeklyClosedDay) {
                return true;
            }

            // Check closed dates array
            return fetchedClosedDates?.some(
                (cd) => {
                    const start = new Date(cd.startDate);
                    const end = new Date(cd.endDate);
                    const check = new Date(date);
                    return check >= start && check <= end && cd.isFullDay;
                }
            ) || false;
        },
        [settings, fetchedClosedDates]
    );

    // Get day name
    const getDayName = useCallback((dayNumber: number): string => {
        return DAY_NAMES[dayNumber] || '';
    }, []);

    // Combined loading state
    const isLoading = isSettingLoading || isClosedDatesLoading || isClosedDateByDateLoading;
    const isTodayClosed = closedStatus.isClosed;

    const contextValue: ClosedDateContextType = {
        settings,
        closedDates: fetchedClosedDates || [],
        todayClosedDate,
        isTodayClosed,
        closedStatus,
        isLoading,
        isNotificationDismissed,
        dismissNotification,
        isDateClosed,
        getDayName
    };

    return (
        <ClosedDateContext.Provider value={contextValue}>
            {children}
        </ClosedDateContext.Provider>
    );
}

// Custom hook to use the context
export function useClosedDate() {
    const context = useContext(ClosedDateContext);
    if (!context) {
        throw new Error('useClosedDate must be used within a ClosedDateProvider');
    }
    return context;
}

export { ClosedDateContext };
