export interface RestaurantInfoResponseDto {
    ownerName?: string;
    restaurantName?: string;
    street?: string;
    streetNo?: string;
    postalCode?: string;
    city?: string;
    country?: string;
    phone?: string;
    email?: string;
    website?: string;
    facebookLink?: string;
    instagramLink?: string;
    youtubeLink?: string;
    googleMapsEmbedUrl?: string;
}

export interface RestaurantSettingsResponseDto {
    id: number;

    // Restaurant Info
    ownerName?: string;
    restaurantName?: string;
    street?: string;
    streetNo?: string;
    postalCode?: string;
    city?: string;
    country?: string;
    phone?: string;
    email?: string;
    website?: string;
    facebookLink?: string;
    instagramLink?: string;
    youtubeLink?: string;
    googleMapsEmbedUrl?: string;

    // Operating Hours
    openingTime: string;
    closingTime: string;
    hasBreakTime: boolean;
    breakStartTime?: string;
    breakEndTime?: string;

    // Capacity
    maxCapacity: number;
    minReservationSize: number;
    maxReservationSize: number;

    // Booking Rules
    timeSlotInterval: number;
    minReservationDuration: number;
    maxReservationDuration: number;
    advanceBookingDays: number;
    minAdvanceHours: number;
    allowSameDayReservation: boolean;

    // Weekly Closure
    weeklyClosedDay?: number;
    weeklyClosedDayName?: string;

    // Order Settings
    allowSameDayOrder: boolean;
    minOrderAdvanceMinutes: number;
    advanceOrderDays: number;
    laterOrderReminderMinutes: number;
    defaultDeliveryTime: number;
    laterPlannedMinAfterOpeningMinutes: number;
    orderCutoffMinutes: number;
}

export interface ClosedDateResponseDto {
    id: number;
    startDate: string;
    endDate: string;
    isFullDay: boolean;
    startTime?: string;
    endTime?: string;
    reason?: string; // locale'e göre tek dil
}

// Notification type enum
export enum ClosedNotificationType {
    WEEKLY_CLOSED = 'weekly_closed',
    SPECIAL_CLOSED = 'special_closed',
    BREAK_TIME = 'break_time',
    OUTSIDE_HOURS = 'outside_hours',
    ORDER_CUTOFF = 'order_cutoff'
}

// Closed status with reason
export interface ClosedStatus {
    isClosed: boolean;
    type: ClosedNotificationType | null;
    reason: string | null;
    canOrder: boolean;
    canReserve: boolean;
    nextOpenTime?: string;
}

// Day names mapping
export const DAY_NAMES: Record<number, string> = {
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
    6: 'saturday'
};
