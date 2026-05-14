'use client';

import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useTranslations } from 'next-intl';
import { useReservation } from '@/hooks/useReservation';
import { UserResponse } from '@/types/user-types';
import { reservationSchema } from '@/utils/validations/reservation-schemas';
import { ReservationFormData } from '@/types/reservation-types';
import ReservationTimeSelection from '@/component/ui/ReservationTimeSelection';
import RestaurantMap from '@/component/ui/RestaurantMap';
import Image from 'next/image';
import pizzaImage from '/public/assets/images/pizza-img.jpg';
import { useLocale } from 'next-intl';
import { ClosedNotificationType } from '@/types/settings-types';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import EndTimeSelection from '@/component/ui/EndTimeSelection';

interface ReservationFormProps {
    userProfile?: UserResponse | null;
}

export default function ReservationForm({ userProfile }: ReservationFormProps) {
    const t = useTranslations();
    const ct = useTranslations('closedNotification');
    const { createReservation, isCreating, isCreateError, createError } =
        useReservation();
    const [showTimeSelection, setShowTimeSelection] = useState(false);
    const [showEndTimeSelection, setShowEndTimeSelection] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const locale = useLocale();
    const { closedStatus } = useClosedDate();

    // Get message based on notification type
    const getMessage = () => {
        switch (closedStatus.type) {
            case ClosedNotificationType.WEEKLY_CLOSED:
                const dayName = closedStatus.reason
                    ? t(closedStatus.reason)
                    : '';
                return ct('weeklyClosedMessage', { day: dayName });

            case ClosedNotificationType.SPECIAL_CLOSED:
                return ct('specialClosedMessage', {
                    reason: closedStatus.reason || t('specialEvent')
                });

            case ClosedNotificationType.BREAK_TIME:
                return ct('breakTimeMessage', {
                    time: closedStatus.nextOpenTime || closedStatus.reason || ''
                });

            case ClosedNotificationType.OUTSIDE_HOURS:
                if (closedStatus.canReserve) {
                    return ct('outsideHoursCanReserveMessage', {
                        hours: closedStatus.reason || ''
                    });
                }
                return ct('outsideHoursMessage', {
                    hours: closedStatus.reason || ''
                });

            case ClosedNotificationType.ORDER_CUTOFF:
                return ct('orderCutoffMessage', {
                    time: closedStatus.reason || ''
                });

            default:
                return ct('closedMessage');
        }
    };

    // Get tomorrow's date as minimum date
    const getTomorrowDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    const initialValues: ReservationFormData = {
        firstName: userProfile?.firstName || '',
        lastName: userProfile?.lastName || '',
        email: userProfile?.email || '',
        phone: userProfile?.phone || '',
        date: '',
        time: '',
        partySize: 2,
        message: ''
    };

    const handleSubmit = async (
        values: ReservationFormData,
        { resetForm }: { resetForm: () => void }
    ) => {
        try {
            const reservationData = {
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                phone: values.phone,
                reservationDate: values.date,
                reservationTime: values.time,
                partySize: Number(values.partySize),
                specialRequests: values.message || undefined
            };

            createReservation({ reservationData, locale });
            resetForm();
            setSelectedDate('');
        } catch (error) {
            console.error('Reservation submission error:', error);
        }
    };

    return (
        <>
            <div className="min-h-screen max-w-7xl mx-auto">
                {closedStatus && !closedStatus.canReserve && (
                    <div className="text-center w-full bg-red-500 text-white p-2 rounded mt-4 mb-2">
                        {getMessage()}
                    </div>
                )}
                {/* Header */}
                <div className="relative w-full h-60 sm:h-80 bg-gray-800 flex items-center justify-center bg-restaurant-header rounded-none sm:rounded-3xl my-0 sm:my-0">
                    <Image
                        src={pizzaImage}
                        className="rounded-none sm:rounded-b-3xl object-cover object-center"
                        alt="Restaurant Background"
                        fill
                        priority
                        loading="eager"
                        quality={90}
                        sizes="100vw"
                    />
                    <div className="text-center text-white z-10 px-4">
                        <h1 className="text-3xl sm:text-5xl font-bold mb-2 sm:mb-4 text-shadow-lg">
                            Ristorante Pizzeria
                        </h1>
                        <h2 className="text-xl sm:text-3xl font-light text-shadow-md">
                            Pinocchio
                        </h2>
                    </div>
                </div>

                <div className="max-w-10xl mx-auto px-6 md:px-0 py-8 sm:py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-20">
                        {/* Map Section */}
                        <div className="lg:col-span-2 order-1 lg:order-1">
                            <RestaurantMap />
                        </div>

                        {/* Reservation Form */}
                        <div className="lg:col-span-3 order-2 lg:order-2">
                            <div className="bg-white border-1 border-burnt-umber rounded-xl shadow-2xl sm:shadow-lg p-6 sm:p-10">
                                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">
                                    {t('makeReservation')}
                                </h3>
                                {isCreateError && (
                                    <div className="text-red-500 text-center mb-4">
                                        {createError?.message ||
                                            t('reservationError')}
                                    </div>
                                )}

                                <Formik
                                    initialValues={initialValues}
                                    validationSchema={reservationSchema}
                                    onSubmit={handleSubmit}
                                    enableReinitialize
                                >
                                    {({ values, setFieldValue }) => {
                                        const handleTimeSelect = (
                                            time: string
                                        ) => {
                                            setFieldValue('time', time);
                                            setShowTimeSelection(false);
                                        };
                                        const handleEndTimeSelect = (
                                            time: string
                                        ) => {
                                            setFieldValue('endTime', time);
                                            setShowEndTimeSelection(false);
                                        };

                                        return (
                                            <>
                                                <Form className="space-y-6 sm:space-y-8">
                                                    {/* Name Fields */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label
                                                                htmlFor="firstName"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t('firstName')}
                                                                *
                                                            </label>
                                                            <Field
                                                                name="firstName"
                                                                type="text"
                                                                placeholder={t(
                                                                    'firstName'
                                                                )}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                            />
                                                            <ErrorMessage
                                                                name="firstName"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>

                                                        <div>
                                                            <label
                                                                htmlFor="lastName"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t('lastName')}*
                                                            </label>
                                                            <Field
                                                                name="lastName"
                                                                type="text"
                                                                placeholder={t(
                                                                    'lastName'
                                                                )}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                            />
                                                            <ErrorMessage
                                                                name="lastName"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Contact Fields */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label
                                                                htmlFor="email"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t('email')}*
                                                            </label>
                                                            <Field
                                                                name="email"
                                                                type="email"
                                                                placeholder={t(
                                                                    'email'
                                                                )}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                            />
                                                            <ErrorMessage
                                                                name="email"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>

                                                        <div>
                                                            <label
                                                                htmlFor="phone"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t('phone')}*
                                                            </label>
                                                            <Field
                                                                name="phone"
                                                                type="tel"
                                                                placeholder={t(
                                                                    'phone'
                                                                )}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                            />
                                                            <ErrorMessage
                                                                name="phone"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Date and Time */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label
                                                                htmlFor="date"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t(
                                                                    'reservationDate'
                                                                )}
                                                                *
                                                            </label>
                                                            <Field
                                                                name="date"
                                                                type="date"
                                                                min={getTomorrowDate()}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                                onChange={(
                                                                    e: React.ChangeEvent<HTMLInputElement>
                                                                ) => {
                                                                    setFieldValue(
                                                                        'date',
                                                                        e.target
                                                                            .value
                                                                    );
                                                                    setSelectedDate(
                                                                        e.target
                                                                            .value
                                                                    );
                                                                    setFieldValue(
                                                                        'time',
                                                                        ''
                                                                    );
                                                                }}
                                                            />
                                                            <ErrorMessage
                                                                name="date"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>
                                                        {/*Start time */}
                                                        <div>
                                                            <label
                                                                htmlFor="time"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t(
                                                                    'selectStartTime'
                                                                )}
                                                                *
                                                            </label>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    values.date &&
                                                                    setShowTimeSelection(
                                                                        true
                                                                    )
                                                                }
                                                                disabled={
                                                                    !values.date
                                                                }
                                                                className={`w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl text-left shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg ${
                                                                    !values.date
                                                                        ? 'bg-gray-100 cursor-not-allowed text-gray-500'
                                                                        : 'bg-white hover:bg-gray-50 text-gray-700'
                                                                }`}
                                                            >
                                                                {values.time ||
                                                                    t(
                                                                        'selectStartTime'
                                                                    )}
                                                            </button>
                                                            <ErrorMessage
                                                                name="time"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Number of Guests and Special Requests */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label
                                                                htmlFor="partySize"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t(
                                                                    'reservationGuests'
                                                                )}
                                                                *
                                                            </label>
                                                            <Field
                                                                name="partySize"
                                                                type="number"
                                                                placeholder={t(
                                                                    'reservationGuests'
                                                                )}
                                                                onChange={(
                                                                    e: React.ChangeEvent<HTMLInputElement>
                                                                ) => {
                                                                    const raw =
                                                                        e.target
                                                                            .value;
                                                                    if (
                                                                        raw ===
                                                                        ''
                                                                    ) {
                                                                        setFieldValue(
                                                                            'partySize',
                                                                            ''
                                                                        );
                                                                        return;
                                                                    }
                                                                    if (
                                                                        !/^[0-9]+$/.test(
                                                                            raw
                                                                        )
                                                                    )
                                                                        return;
                                                                    const n =
                                                                        Math.min(
                                                                            130,
                                                                            Math.max(
                                                                                1,
                                                                                Number(
                                                                                    raw
                                                                                )
                                                                            )
                                                                        );
                                                                    setFieldValue(
                                                                        'partySize',
                                                                        n
                                                                    );
                                                                }}
                                                                onKeyDown={(
                                                                    e: React.KeyboardEvent<HTMLInputElement>
                                                                ) => {
                                                                    if (
                                                                        [
                                                                            'e',
                                                                            'E',
                                                                            '+',
                                                                            '-',
                                                                            '.'
                                                                        ].includes(
                                                                            e.key
                                                                        )
                                                                    ) {
                                                                        e.preventDefault();
                                                                    }
                                                                }}
                                                                className="w-full px-2 sm:px-3 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg"
                                                            />
                                                            <ErrorMessage
                                                                name="partySize"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>

                                                        <div>
                                                            <label
                                                                htmlFor="message"
                                                                className="block text-sm font-semibold text-gray-700 mb-3"
                                                            >
                                                                {t(
                                                                    'specialRequests'
                                                                )}
                                                            </label>
                                                            <Field
                                                                name="message"
                                                                as="textarea"
                                                                rows={4}
                                                                placeholder={t(
                                                                    'specialRequestsPlaceholder'
                                                                )}
                                                                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl shadow-lg sm:shadow-none focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-base sm:text-lg resize-none"
                                                            />
                                                            <ErrorMessage
                                                                name="message"
                                                                component="div"
                                                                className="text-red-500 text-sm mt-2"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Submit Button */}
                                                    <div className="pt-6 sm:pt-8">
                                                        <button
                                                            type="submit"
                                                            disabled={
                                                                isCreating ||
                                                                closedStatus?.canReserve ===
                                                                    false
                                                            }
                                                            className="w-full bg-[#8B4513] text-white py-4 sm:py-5 px-6 sm:px-8 rounded-xl font-bold text-lg sm:text-xl hover:bg-[#7A3A0F] focus:outline-none focus:ring-4 focus:ring-[#8B4513] focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                                                        >
                                                            {isCreating
                                                                ? t(
                                                                      'submitting'
                                                                  )
                                                                : t(
                                                                      'makeReservation'
                                                                  )}
                                                        </button>
                                                    </div>
                                                </Form>

                                                {/* Time Selection Modal */}
                                                <ReservationTimeSelection
                                                    isOpen={showTimeSelection}
                                                    onClose={() =>
                                                        setShowTimeSelection(
                                                            false
                                                        )
                                                    }
                                                    onSelectTime={
                                                        handleTimeSelect
                                                    }
                                                    selectedDate={selectedDate}
                                                    selectedTime={values.time}
                                                />
                                            </>
                                        );
                                    }}
                                </Formik>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
