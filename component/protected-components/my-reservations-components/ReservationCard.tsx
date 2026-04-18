'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Reservation, ReservationStatus } from '@/types/reservation-types';
import { Calendar, Users, UtensilsCrossed, Edit, X } from 'lucide-react';
import { useLocale } from 'next-intl';
import { SiSharp } from 'react-icons/si';

interface ReservationCardProps {
    reservation: Reservation;
    onEdit?: (reservation: Reservation) => void;
    onCancel?: (reservation: Reservation) => void;
}

export default function ReservationCard({
    reservation,
    onEdit,
    onCancel
}: ReservationCardProps) {
    const t = useTranslations('myReservations');
    const locale = useLocale();

    const showActions = reservation.status === ReservationStatus.CONFIRMED;

    const getStatusLabel = (status: ReservationStatus) => {
        switch (status) {
            case ReservationStatus.CONFIRMED:
                return t('status.confirmed');
            case ReservationStatus.COMPLETED:
                return t('status.completed');
            case ReservationStatus.CANCELLED:
                return t('status.cancelled');
            default:
                return status;
        }
    };

    const getStatusStyles = (status: ReservationStatus) => {
        switch (status) {
            case ReservationStatus.CONFIRMED:
                return 'bg-green-100 text-green-800';
            case ReservationStatus.COMPLETED:
                return 'bg-blue-100 text-blue-800';
            case ReservationStatus.CANCELLED:
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (date: string, time: string) => {
        const dateObj = new Date(date);
        const localeCode =
            locale === 'de' ? 'de-DE' : locale === 'it' ? 'it-IT' : 'en-US';
        const options: Intl.DateTimeFormatOptions = {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        };
        const formattedDate = dateObj.toLocaleDateString(localeCode, options);
        return `${formattedDate} – ${time}`;
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
            {/* Header with Restaurant name and Status */}
            <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-2">
                    <SiSharp className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                    <span className="font-medium text-gray-800 text-sm sm:text-base">
                        {/* {t('card.restaurant')} */}
                        {reservation.reservationNumber}
                    </span>
                </div>
                <span
                    className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusStyles(
                        reservation.status
                    )}`}
                >
                    {getStatusLabel(reservation.status)}
                </span>
            </div>

            {/* Reservation Details */}
            <div className="space-y-1.5 sm:space-y-2 text-gray-600">
                <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm">
                        {formatDate(
                            reservation.reservationDate,
                            reservation.reservationTime
                        )}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm">
                        {reservation.partySize} {t('card.persons')}
                    </span>
                </div>

                {reservation.tableId && (
                    <div className="flex items-center gap-2">
                        <svg
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 6h16M4 10h16M4 14h16M4 18h16"
                            />
                        </svg>
                        <span className="text-xs sm:text-sm">
                            {t('card.table')} {reservation.tableId}
                        </span>
                    </div>
                )}
            </div>

            {/* Action Buttons - Only for Pending and Confirmed */}
            {showActions && (
                <div className="flex gap-2 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100">
                    <button
                        onClick={() => onEdit?.(reservation)}
                        className="flex-1 flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-light-brown text-white rounded-md sm:rounded-lg hover:bg-light-brown-hover transition-colors text-xs sm:text-sm font-medium"
                    >
                        <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                        {t('card.edit')}
                    </button>
                    <button
                        onClick={() => onCancel?.(reservation)}
                        className="flex-1 flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 border border-red-500 text-red-500 rounded-md sm:rounded-lg hover:bg-red-50 transition-colors text-xs sm:text-sm font-medium"
                    >
                        <X className="w-3 h-3 sm:w-4 sm:h-4" />
                        {t('card.cancel')}
                    </button>
                </div>
            )}
        </div>
    );
}
