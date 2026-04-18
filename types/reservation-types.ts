export interface ReservationFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    partySize: number;
    message?: string;
}

export interface ReservationRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    reservationDate: string;
    reservationTime: string;
    partySize: number;
    specialRequests?: string;
}

export interface ReservationResponse {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    reservationDate: string;
    reservationTime: string;
    partySize: number;
    specialRequests?: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
    createdAt: string;
    updatedAt: string;
}

export interface TimeSlot {
    value: string;
    label: string;
    available: boolean;
}

export enum ReservationStatus {
    CONFIRMED = 'confirmed',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed'
}

export interface Reservation {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    partySize: number;
    reservationDate: string;
    reservationTime: string;
    specialRequests?: string;
    tableId?: number;
    reservationNumber: string;
    status: ReservationStatus;
    userId?: number;
    isGuestReservation: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ReservationPaginatedResponse {
    data: Reservation[];
    total: number;
    page: number;
    limit: number;
}

export interface EditFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    reservationDate: string;
    reservationTime: string;
    partySize: number;
    specialRequests: string;
}

export const STATUS_CONFIG = {
    [ReservationStatus.CONFIRMED]: {
        label: 'Bestätigt',
        color: 'bg-green-500',
        textColor: 'text-white'
    },
    [ReservationStatus.CANCELLED]: {
        label: 'Storniert',
        color: 'bg-red-500',
        textColor: 'text-white'
    },
    [ReservationStatus.COMPLETED]: {
        label: 'Abgeschlossen',
        color: 'bg-gray-500',
        textColor: 'text-white'
    }
};

export const TAB_CONFIG = [
    {
        key: 'vergangen',
        label: 'Vergangen',
        href: '/service/dashboard/user-dashboard/my-reservations/completed',
        status: ReservationStatus.COMPLETED
    },
    {
        key: 'storniert',
        label: 'Storniert',
        href: '/service/dashboard/user-dashboard/my-reservations/canceled',
        status: ReservationStatus.CANCELLED
    },
    {
        key: 'bestaetigt',
        label: 'Bestätigt',
        href: '/service/dashboard/user-dashboard/my-reservations/confirmed',
        status: ReservationStatus.CONFIRMED
    }
];
