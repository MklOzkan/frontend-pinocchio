import { TimeSlot } from '@/types/reservation-types';
import {
    ClosedDateResponseDto,
    RestaurantSettingsResponseDto
} from '@/types/settings-types';

export const RESERVATION_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export interface ReservationDateAvailability {
    isBlocked: boolean;
    reason: 'weekly_closed' | 'special_closed' | null;
    fullDayClosure?: ClosedDateResponseDto;
    partialClosures: ClosedDateResponseDto[];
}

export interface ReservationTimeAvailability {
    isBlocked: boolean;
    reason: 'outside_hours' | 'special_closed' | null;
    matchingClosure?: ClosedDateResponseDto;
}

const normalizeDateString = (value: string): string => value.slice(0, 10);

const getLocalDateFromString = (date: string): Date => {
    const [year, month, day] = normalizeDateString(date).split('-').map(Number);
    return new Date(year, month - 1, day);
};

export const parseTimeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

export const isDateWithinRange = (
    date: string,
    startDate: string,
    endDate: string
): boolean => {
    const normalizedDate = normalizeDateString(date);
    return (
        normalizedDate >= normalizeDateString(startDate) &&
        normalizedDate <= normalizeDateString(endDate)
    );
};

export const isTimeWithinRange = (
    time: string,
    startTime: string,
    endTime: string
): boolean => {
    const timeMinutes = parseTimeToMinutes(time);
    return (
        timeMinutes >= parseTimeToMinutes(startTime) &&
        timeMinutes < parseTimeToMinutes(endTime)
    );
};

export const getReservationDateAvailability = (
    date: string,
    settings?: RestaurantSettingsResponseDto,
    closedDates: ClosedDateResponseDto[] = []
): ReservationDateAvailability => {
    if (!date || !settings) {
        return {
            isBlocked: false,
            reason: null,
            partialClosures: []
        };
    }

    const checkDate = getLocalDateFromString(date);
    const isWeeklyClosed =
        settings.weeklyClosedDay !== undefined &&
        checkDate.getDay() === settings.weeklyClosedDay;

    const fullDayClosure = closedDates.find(
        (closedDate) =>
            closedDate.isFullDay &&
            isDateWithinRange(date, closedDate.startDate, closedDate.endDate)
    );

    const partialClosures = closedDates.filter(
        (closedDate) =>
            !closedDate.isFullDay &&
            isDateWithinRange(date, closedDate.startDate, closedDate.endDate)
    );

    return {
        isBlocked: isWeeklyClosed || Boolean(fullDayClosure),
        reason: isWeeklyClosed
            ? 'weekly_closed'
            : fullDayClosure
              ? 'special_closed'
              : null,
        fullDayClosure,
        partialClosures
    };
};

export const getReservationTimeAvailability = (
    date: string,
    time: string,
    settings?: RestaurantSettingsResponseDto,
    closedDates: ClosedDateResponseDto[] = []
): ReservationTimeAvailability => {
    if (!date || !time || !settings) {
        return {
            isBlocked: false,
            reason: null
        };
    }

    const dateAvailability = getReservationDateAvailability(
        date,
        settings,
        closedDates
    );

    if (dateAvailability.isBlocked) {
        return {
            isBlocked: true,
            reason:
                dateAvailability.reason === 'special_closed'
                    ? 'special_closed'
                    : null,
            matchingClosure: dateAvailability.fullDayClosure
        };
    }

    const timeMinutes = parseTimeToMinutes(time);
    const openingMinutes = parseTimeToMinutes(settings.openingTime);
    const closingMinutes = parseTimeToMinutes(settings.closingTime);

    if (timeMinutes < openingMinutes || timeMinutes >= closingMinutes) {
        return {
            isBlocked: true,
            reason: 'outside_hours'
        };
    }

    const matchingClosure = dateAvailability.partialClosures.find(
        (closedDate) =>
            closedDate.startTime &&
            closedDate.endTime &&
            isTimeWithinRange(time, closedDate.startTime, closedDate.endTime)
    );

    return {
        isBlocked: Boolean(matchingClosure),
        reason: matchingClosure ? 'special_closed' : null,
        matchingClosure
    };
};

export const buildReservationTimeSlots = (
    settings?: RestaurantSettingsResponseDto,
    date?: string,
    closedDates: ClosedDateResponseDto[] = []
): TimeSlot[] => {
    if (!settings) {
        return [];
    }

    const openingMinutes = parseTimeToMinutes(settings.openingTime);
    const closingMinutes = parseTimeToMinutes(settings.closingTime);
    const interval = settings.timeSlotInterval || 30;
    const dateAvailability = date
        ? getReservationDateAvailability(date, settings, closedDates)
        : {
              isBlocked: false,
              reason: null,
              partialClosures: []
          };

    if (dateAvailability.isBlocked) {
        return [];
    }

    const slots: TimeSlot[] = [];

    for (
        let minutes = openingMinutes;
        minutes < closingMinutes;
        minutes += interval
    ) {
        const hours = Math.floor(minutes / 60);
        const remainder = minutes % 60;
        const timeValue = `${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;

        const isBlocked = dateAvailability.partialClosures.some(
            (closedDate) =>
                closedDate.startTime &&
                closedDate.endTime &&
                isTimeWithinRange(
                    timeValue,
                    closedDate.startTime,
                    closedDate.endTime
                )
        );

        slots.push({
            value: timeValue,
            label: timeValue,
            available: !isBlocked
        });
    }

    return slots;
};

export const getBreakHoursLabel = (
    settings?: RestaurantSettingsResponseDto
): string | null => {
    if (
        !settings?.hasBreakTime ||
        !settings.breakStartTime ||
        !settings.breakEndTime
    ) {
        return null;
    }

    return `${settings.breakStartTime} - ${settings.breakEndTime}`;
};

export const formatDateForDisplay = (date: string, locale: string): string => {
    return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(getLocalDateFromString(date));
};

export const isCurrentOrUpcomingClosedDate = (
    closedDate: ClosedDateResponseDto,
    today: string
): boolean =>
    normalizeDateString(closedDate.endDate) >= normalizeDateString(today);
