'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Reservation } from '@/types/reservation-types';
import ReservationCard from './ReservationCard';

interface ReservationListProps {
    reservations: Reservation[];
    isLoading?: boolean;
    onEdit?: (reservation: Reservation) => void;
    onCancel?: (reservation: Reservation) => void;
    emptyMessage?: string;
}

export default function ReservationList({
    reservations,
    isLoading,
    onEdit,
    onCancel,
    emptyMessage
}: ReservationListProps) {
    const t = useTranslations('myReservations');
    const displayEmptyMessage = emptyMessage || t('empty.default');

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5 animate-pulse"
                    >
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="h-4 sm:h-5 bg-gray-200 rounded w-32 sm:w-40"></div>
                            <div className="h-5 sm:h-6 bg-gray-200 rounded-full w-16 sm:w-20"></div>
                        </div>
                        <div className="space-y-1.5 sm:space-y-2">
                            <div className="h-3 sm:h-4 bg-gray-200 rounded w-40 sm:w-48"></div>
                            <div className="h-3 sm:h-4 bg-gray-200 rounded w-24 sm:w-32"></div>
                            <div className="h-3 sm:h-4 bg-gray-200 rounded w-20 sm:w-24"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (reservations.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-6 sm:p-8 text-center">
                <div className="text-gray-400 mb-2">
                    <svg
                        className="w-10 h-10 sm:w-12 sm:h-12 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
                <p className="text-gray-500 text-sm sm:text-base">
                    {displayEmptyMessage}
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {reservations.map((reservation) => (
                <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                    onEdit={onEdit}
                    onCancel={onCancel}
                />
            ))}
        </div>
    );
}
