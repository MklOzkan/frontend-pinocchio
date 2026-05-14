'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useTranslations } from 'next-intl';
import {
    reservationService,
    UpdateReservationRequest
} from '@/services/reservationService';
import {
    Reservation,
    ReservationStatus,
    EditFormData
} from '@/types/reservation-types';
import {
    ArrowLeft,
    Loader2,
    Calendar,
    Clock,
    Users,
    MessageSquare
} from 'lucide-react';
import ReservationTimeSelection from '@/component/ui/ReservationTimeSelection';
import { editReservationSchema } from '@/utils/validations/reservation-schemas';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import { ClosedNotificationType } from '@/types/settings-types';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function EditReservationPage() {
    const t = useTranslations();
    const ct = useTranslations('closedNotification');
    const { data: session, status: authStatus } = useRequireAuth();
    const router = useRouter();
    const params = useParams();
    const queryClient = useQueryClient();

    const reservationId = Number(params.id);
    const userId = session?.customerId;

    const [showTimeSelection, setShowTimeSelection] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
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

    // Fetch reservation data
    const {
        data: reservation,
        isLoading: isLoadingReservation,
        isError: isErrorReservation,
        error: reservationError
    } = useQuery<Reservation>({
        queryKey: ['reservation', userId, reservationId],
        queryFn: () =>
            reservationService.getReservation(userId!, reservationId),
        enabled: !!userId && !!reservationId && authStatus === 'authenticated'
    });

    // Set selected date when reservation loads
    useEffect(() => {
        if (reservation?.reservationDate) {
            setSelectedDate(reservation.reservationDate);
        }
    }, [reservation]);

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: (updateData: UpdateReservationRequest) =>
            reservationService.updateReservation({
                userId: userId!,
                reservationId,
                updateData,
                locale: 'de'
            }),
        onSuccess: () => {
            setSubmitSuccess(true);
            setSubmitError(null);
            queryClient.invalidateQueries({
                queryKey: ['completed_reservations', userId]
            });
            queryClient.invalidateQueries({
                queryKey: ['reservation', userId, reservationId]
            });
            queryClient.refetchQueries({
                queryKey: ['completed_reservations', userId]
            });

            // Redirect after short delay
            setTimeout(() => {
                router.back();
            }, 1500);
        },
        onError: (error: Error) => {
            setSubmitError(
                error.message || 'Fehler beim Aktualisieren der Reservierung.'
            );
            setSubmitSuccess(false);
        }
    });

    // Check if reservation can be edited
    const canEdit = reservation?.status === ReservationStatus.CONFIRMED;

    // Initial form values
    const initialValues: EditFormData = {
        firstName: reservation?.firstName || '',
        lastName: reservation?.lastName || '',
        email: reservation?.email || '',
        phone: reservation?.phone || '',
        reservationDate: reservation?.reservationDate || '',
        reservationTime: reservation?.reservationTime || '',
        partySize: reservation?.partySize || 2,
        specialRequests: reservation?.specialRequests || ''
    };

    // Handle form submit
    const handleSubmit = async (values: EditFormData) => {
        setSubmitError(null);

        const updateData: UpdateReservationRequest = {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            phone: values.phone,
            reservationDate: values.reservationDate,
            reservationTime: values.reservationTime,
            partySize: values.partySize,
            specialRequests: values.specialRequests || undefined
        };

        updateMutation.mutate(updateData);
    };

    // Auth loading
    if (authStatus === 'loading') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#8B4513] mx-auto mb-4" />
                    <p className="text-gray-600">
                        {t('editReservation.loadingAuth')}
                    </p>
                </div>
            </div>
        );
    }

    if (authStatus !== 'authenticated' || !userId) {
        return null;
    }

    // Loading reservation
    if (isLoadingReservation) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#8B4513] mx-auto mb-4" />
                    <p className="text-gray-600">
                        {t('editReservation.loadingReservation')}
                    </p>
                </div>
            </div>
        );
    }

    // Error loading reservation
    if (isErrorReservation) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full text-center">
                    <div className="text-red-500 mb-4">
                        <svg
                            className="w-12 h-12 mx-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        {t('editReservation.errorTitle')}
                    </h2>
                    <p className="text-gray-600 mb-4">
                        {(reservationError as Error)?.message ||
                            t('editReservation.errorLoadingReservation')}
                    </p>
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#6d3610] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        {t('editReservation.back')}
                    </button>
                </div>
            </div>
        );
    }

    // Cannot edit
    if (!canEdit) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full text-center">
                    <div className="text-yellow-500 mb-4">
                        <svg
                            className="w-12 h-12 mx-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        {t('editReservation.cannotEditTitle')}
                    </h2>
                    <p className="text-gray-600 mb-4">
                        {t('editReservation.cannotEditMessage')} &quot;
                        {reservation?.status}&quot;.
                    </p>
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#6d3610] transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        {t('editReservation.back')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto ">
            {/* Form Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {/* Header */}
                <div className="bg-light-brown px-4 sm:px-6 py-4 sm:py-5">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors "
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm sm:text-base">
                            {t('editReservation.back')}
                        </span>
                    </button>
                    <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-white text-center">
                        {t('editReservation.title')}
                    </h1>
                    {reservation?.reservationNumber && (
                        <p className="text-white/80 text-center text-xs sm:text-sm mt-1">
                            {t('editReservation.reservationNumber')}:{' '}
                            {reservation.reservationNumber}
                        </p>
                    )}
                </div>

                {/* Success Message */}
                {submitSuccess && (
                    <div className="mx-4 sm:mx-6 mt-4 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-green-700 text-sm sm:text-base text-center">
                            ✓ {t('editReservation.successMessage')}
                        </p>
                    </div>
                )}

                {/* Error Message */}
                {submitError && (
                    <div className="mx-4 sm:mx-6 mt-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-sm sm:text-base text-center">
                            {submitError}
                        </p>
                    </div>
                )}

                {closedStatus && !closedStatus.canReserve && (
                    <div className="text-center w-full bg-red-500 text-white p-2 rounded mt-4 mb-2">
                        {getMessage()}
                    </div>
                )}

                {/* Formik Form */}
                <Formik
                    initialValues={initialValues}
                    validationSchema={editReservationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ values, setFieldValue, isSubmitting }) => {
                        const handleTimeSelect = (time: string) => {
                            setFieldValue('reservationTime', time);
                            setShowTimeSelection(false);
                        };

                        return (
                            <>
                                <Form className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
                                    {/* Name Fields */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                        <div>
                                            <label
                                                htmlFor="firstName"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                {t('firstName')}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <Field
                                                name="firstName"
                                                type="text"
                                                placeholder={t('firstName')}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                            />
                                            <ErrorMessage
                                                name="firstName"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="lastName"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                {t('lastName')}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <Field
                                                name="lastName"
                                                type="text"
                                                placeholder={t('lastName')}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                            />
                                            <ErrorMessage
                                                name="lastName"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>
                                    </div>

                                    {/* Contact Fields */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                        <div>
                                            <label
                                                htmlFor="email"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                {t('email')}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <Field
                                                name="email"
                                                type="email"
                                                placeholder={t('email')}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                            />
                                            <ErrorMessage
                                                name="email"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="phone"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                {t('phone')}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <Field
                                                name="phone"
                                                type="tel"
                                                placeholder={t('phone')}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                            />
                                            <ErrorMessage
                                                name="phone"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="reservationDate"
                                            className="block text-sm font-medium text-gray-700 mb-1.5"
                                        >
                                            <span className="flex items-center gap-1.5">
                                                <Calendar className="w-4 h-4 text-gray-500" />
                                                {t('reservationDate')}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </span>
                                        </label>
                                        <Field
                                            name="reservationDate"
                                            type="date"
                                            min={getTomorrowDate()}
                                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>
                                            ) => {
                                                setFieldValue(
                                                    'reservationDate',
                                                    e.target.value
                                                );
                                                setSelectedDate(e.target.value);
                                                setFieldValue(
                                                    'reservationTime',
                                                    ''
                                                ); // Reset time when date changes
                                            }}
                                        />
                                        <ErrorMessage
                                            name="reservationDate"
                                            component="div"
                                            className="text-red-500 text-xs sm:text-sm mt-1"
                                        />
                                    </div>

                                    {/* Start and End Time */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                        {/* Start Time */}
                                        <div>
                                            <label
                                                htmlFor="reservationTime"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <Clock className="w-4 h-4 text-gray-500" />
                                                    {t('selectStartTime')}
                                                    <span className="text-red-500">
                                                        *
                                                    </span>
                                                </span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    values.reservationDate &&
                                                    setShowTimeSelection(true)
                                                }
                                                disabled={
                                                    !values.reservationDate
                                                }
                                                className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl text-left focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base ${
                                                    !values.reservationDate
                                                        ? 'bg-gray-100 cursor-not-allowed text-gray-500'
                                                        : 'bg-white hover:bg-gray-50 text-gray-700'
                                                }`}
                                            >
                                                {values.reservationTime
                                                    ? values.reservationTime
                                                    : t('selectStartTime')}
                                            </button>
                                            <ErrorMessage
                                                name="reservationTime"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>
                                    </div>

                                    {/* Party Size and Special Requests */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                        <div>
                                            <label
                                                htmlFor="partySize"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <Users className="w-4 h-4 text-gray-500" />
                                                    {t('reservationGuests')}
                                                    <span className="text-red-500">
                                                        *
                                                    </span>
                                                </span>
                                            </label>
                                            <Field
                                                name="partySize"
                                                type="number"
                                                min={1}
                                                max={130}
                                                placeholder={t(
                                                    'reservationGuests'
                                                )}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base"
                                                onChange={(
                                                    e: React.ChangeEvent<HTMLInputElement>
                                                ) => {
                                                    const value =
                                                        e.target.value;
                                                    if (
                                                        /^[0-9]*$/.test(value)
                                                    ) {
                                                        if (
                                                            value === '' ||
                                                            (Number(value) >=
                                                                1 &&
                                                                Number(value) <=
                                                                    130)
                                                        ) {
                                                            setFieldValue(
                                                                'partySize',
                                                                value === ''
                                                                    ? ''
                                                                    : Number(
                                                                          value
                                                                      )
                                                            );
                                                        }
                                                    }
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
                                                        ].includes(e.key)
                                                    ) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            />
                                            <ErrorMessage
                                                name="partySize"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="specialRequests"
                                                className="block text-sm font-medium text-gray-700 mb-1.5"
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <MessageSquare className="w-4 h-4 text-gray-500" />
                                                    {t('specialRequests')}
                                                </span>
                                            </label>
                                            <Field
                                                name="specialRequests"
                                                as="textarea"
                                                rows={3}
                                                placeholder={t(
                                                    'specialRequestsPlaceholder'
                                                )}
                                                className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 text-sm sm:text-base resize-none"
                                            />
                                            <ErrorMessage
                                                name="specialRequests"
                                                component="div"
                                                className="text-red-500 text-xs sm:text-sm mt-1"
                                            />
                                        </div>
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => router.back()}
                                            className="w-full sm:w-1/2 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base order-2 sm:order-1"
                                        >
                                            {t('editReservation.cancel')}
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={
                                                isSubmitting ||
                                                updateMutation.isPending ||
                                                closedStatus?.canReserve ===
                                                    false
                                            }
                                            className="w-full sm:w-1/2 px-4 py-3 bg-light-brown text-white rounded-full hover:bg-light-brown-hover transition-colors font-medium text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 order-1 sm:order-2"
                                        >
                                            {(isSubmitting ||
                                                updateMutation.isPending) && (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            )}
                                            {t('editReservation.saveChanges')}
                                        </button>
                                    </div>
                                </Form>

                                {/* Time Selection Modal */}
                                <ReservationTimeSelection
                                    isOpen={showTimeSelection}
                                    onClose={() => setShowTimeSelection(false)}
                                    onSelectTime={handleTimeSelect}
                                    selectedDate={selectedDate}
                                    selectedTime={values.reservationTime}
                                />
                            </>
                        );
                    }}
                </Formik>
            </div>

            {/* Current Reservation Info */}
            <div className="mt-4 sm:mt-6 bg-white rounded-xl shadow p-4 sm:p-5">
                <h3 className="text-sm font-medium text-gray-500 mb-3">
                    {t('editReservation.currentDetails')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="flex items-center">
                        <span className="text-gray-500">
                            {t('editReservation.status')}:
                        </span>
                        <span
                            className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                                reservation?.status ===
                                ReservationStatus.CONFIRMED
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-orange-100 text-orange-700'
                            }`}
                        >
                            {reservation?.status === ReservationStatus.CONFIRMED
                                ? t('editReservation.confirmed')
                                : t('editReservation.pending')}
                        </span>
                    </div>
                    <div>
                        <span className="text-gray-500">
                            {t('editReservation.createdAt')}:
                        </span>
                        <span className="ml-2 text-gray-700">
                            {reservation?.createdAt
                                ? new Date(
                                      reservation.createdAt
                                  ).toLocaleDateString('de-DE')
                                : '-'}
                        </span>
                    </div>
                    {reservation?.tableId && (
                        <div>
                            <span className="text-gray-500">
                                {t('editReservation.table')}:
                            </span>
                            <span className="ml-2 text-gray-700">
                                {reservation.tableId}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
