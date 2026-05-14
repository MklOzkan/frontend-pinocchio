'use client';

import React, { useState, useEffect, MouseEvent } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { Send, Globe } from 'lucide-react';
import { HiOutlineMenu } from 'react-icons/hi';
import { MdOutlineAccessTime, MdMenuBook } from 'react-icons/md';
import { useReservation } from '@/hooks/useReservation';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { reservationSchema } from '@/utils/validations/reservation-schemas';
import { ReservationFormData } from '@/types/reservation-types';
import { UserResponse } from '@/types/user-types';
import { usersService } from '@/services/usersService';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';
import { uploadService } from '@/services/uploadService';
import ReservationTimeSelection from '@/component/ui/ReservationTimeSelection';
import LoginQuestion from '@/component/greeting-components/sidebars/LoginQuestion';
import TimesSidebar from '@/component/greeting-components/sidebars/TimesSidebar';
import MenuInGreeting from '@/component/greeting-components/sidebars/MenuInGreeting';
import ReservationHoursModal from '@/component/order-components/ReservationHoursModal';
import { Header } from '@/component/layout-components/public-layout-component/Header';
import { MobilHeader } from '@/component/layout-components/public-layout-component/MobilHeader';
import { Footer } from '@/component/layout-components/public-layout-component/Footer';
import DesktopLocationSidebar from '@/component/greeting-components/sidebars/DesktopLocationSidebar';
import UserMenu from '@/component/layout-components/public-layout-component/user-menu-desktop/UserMenu';
import PublicSidebar from '@/component/layout-components/public-layout-component/PublicSidebar';
import { useCart } from '@/contexts/CartContext';
import { useClosedDate } from '@/contexts/ClosedDateContext';
import { DAY_NAMES } from '@/types/settings-types';
import pizzaImage from '@/public/assets/images/restaurant-photo.jpeg';
import greetingLogo from '@/public/assets/images/b_logo.png';
import { useAppAuth } from '@/hooks/useAppAuth';
import {
    getReservationDateAvailability,
    getReservationTimeAvailability
} from '@/utils/reservation-availability';

export default function ReservationPage() {
    const t = useTranslations();
    const rt = useTranslations('reservationPage');
    const dayT = useTranslations('timeSidebar.days');
    const locale = useLocale();
    const router = useRouter();
    const { info } = useRestaurantInfo();
    const { accessToken, customerId, isAuthenticated } = useAppAuth();
    const gt = useTranslations('greetingPage');
    const { width, height } = useScreenSize({ mobile: 768 });
    const { createReservation, isCreating, isCreateError, createError } =
        useReservation();
    const {
        settings,
        closedDates,
        isLoading: isAvailabilityLoading
    } = useClosedDate();

    const { cart, cartResponse } = useCart();
    const [showTimeSelection, setShowTimeSelection] = useState(false);
    const [showHoursModal, setShowHoursModal] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isLocationOpen, setLocationOpen] = useState(false);
    const [isUserMenuOpen, setUserMenuOpen] = useState(false);
    const [isPublicSidebarOpen, setPublicSidebarOpen] = useState(false);
    const [cartItemsCount, setCartItemsCount] = useState(0);
    const [sidebars, setSidebars] = useState({
        times: false,
        menu: false
    });

    useEffect(() => {
        if (isAuthenticated && accessToken) {
            const totalItems =
                cartResponse?.itemCount ||
                cartResponse?.items?.reduce(
                    (total, item) => total + item.quantity,
                    0
                );
            setCartItemsCount(totalItems || 0);
        } else {
            const totalItems =
                cart?.itemCount ||
                cart?.items?.reduce((total, item) => total + item.quantity, 0);
            setCartItemsCount(totalItems || 0);
        }
    }, [accessToken, cart, cartResponse, isAuthenticated]);

    const toggleLocation = (e: MouseEvent) => {
        e.preventDefault();
        setLocationOpen(!isLocationOpen);
    };

    const toggleUserMenu = (e: MouseEvent) => {
        e.preventDefault();
        if (isAuthenticated && accessToken) {
            setUserMenuOpen(!isUserMenuOpen);
        } else {
            setPublicSidebarOpen(!isPublicSidebarOpen);
        }
    };

    const userId = customerId ?? undefined;

    const { data: userData } = useQuery<UserResponse, Error>({
        queryKey: ['user', userId, isAuthenticated],
        queryFn: () => usersService.getUser(),
        enabled: !!userId && isAuthenticated
    });

    const getReasonSuffix = (reason?: string) => {
        return reason ? `: ${reason}` : '';
    };

    const getSelectionMessage = (
        selectedDateValue: string,
        selectedDateAvailability: ReturnType<
            typeof getReservationDateAvailability
        >,
        selectedTimeAvailability: ReturnType<
            typeof getReservationTimeAvailability
        >
    ) => {
        if (!selectedDateValue || !settings) {
            return null;
        }

        if (
            selectedDateAvailability.reason === 'weekly_closed' &&
            settings.weeklyClosedDay !== undefined
        ) {
            return rt('selectedDateWeeklyClosed', {
                day: dayT(DAY_NAMES[settings.weeklyClosedDay])
            });
        }

        if (selectedDateAvailability.fullDayClosure) {
            return rt('selectedDateSpecialClosed', {
                reasonSuffix: getReasonSuffix(
                    selectedDateAvailability.fullDayClosure.reason
                )
            });
        }

        if (
            selectedTimeAvailability.reason === 'special_closed' &&
            selectedTimeAvailability.matchingClosure?.startTime &&
            selectedTimeAvailability.matchingClosure?.endTime
        ) {
            return rt('selectedTimeSpecialClosed', {
                startTime: selectedTimeAvailability.matchingClosure.startTime,
                endTime: selectedTimeAvailability.matchingClosure.endTime,
                reasonSuffix: getReasonSuffix(
                    selectedTimeAvailability.matchingClosure.reason
                )
            });
        }

        if (selectedTimeAvailability.reason === 'outside_hours') {
            return rt('selectedTimeOutsideHours', {
                openingTime: settings.openingTime,
                closingTime: settings.closingTime
            });
        }

        return null;
    };

    const getTomorrowDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    const initialValues: ReservationFormData = {
        firstName: userData?.firstName || '',
        lastName: userData?.lastName || '',
        email: userData?.email || '',
        phone: userData?.phone || '',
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
        } catch (error) {
            console.error('Reservation submission error:', error);
        }
    };

    const handleReservationForMenuButton = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsLoginModalOpen(true);
    };

    const handleLogin = () => {
        router.push(`/${locale}/login?redirect=/reservation`);
        setIsLoginModalOpen(false);
    };

    const handleRegister = () => {
        router.push(`/${locale}/register`);
        setIsLoginModalOpen(false);
    };

    const handleContinueWithoutLogin = () => {
        setIsLoginModalOpen(false);
    };

    const toggleSidebar = (key: keyof typeof sidebars) => {
        setSidebars((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const inputClass =
        'w-full px-4 py-3 border-2 border-golden-brown/60 rounded-lg bg-white text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-burnt-umber focus:border-burnt-umber transition-all duration-200 text-base';

    if (width === 0) return null;

    return (
        <div className="lg:flex lg:h-screen lg:overflow-hidden">
            {/* Left Side - Background Image + BottomNav (hidden on mobile) */}
            <div className="relative hidden lg:flex lg:flex-col lg:w-[45%] lg:h-screen">
                <Image
                    src={pizzaImage}
                    alt="Restaurant Background"
                    fill
                    priority
                    quality={90}
                    sizes="45vw"
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/40" />

                {/* Logo */}
                <Link
                    href={`/${locale}`}
                    className="absolute top-6 left-1/2 -translate-x-1/2 z-20 h-20 w-20 xl:h-25 xl:w-25 transition-transform hover:scale-105"
                >
                    <Image
                        src={greetingLogo}
                        alt="Logo"
                        fill
                        sizes="10vw"
                        className="object-contain w-auto h-auto"
                    />
                </Link>

                {/* Text Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                    <p className="text-golden-brown text-3xl xl:text-4xl tracking-[0.3em] font-serif uppercase text-shadow-lg mb-4">
                        PINOCCHIO
                    </p>
                    <h1 className="text-white text-5xl xl:text-6xl font-serif italic text-shadow-lg">
                        {rt('heroTitle')}
                    </h1>
                </div>

                {/* Bottom Navigation - inside left panel */}
                <div className="absolute bottom-6 left-0 right-0 z-20 px-4 py-16">
                    <div className="bg-black/30 rounded-full border border-gray-700">
                        <div className="flex items-center justify-center py-2 px-2 py-4 xl:px-4">
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2 xl:gap-4 px-2 xl:px-6">
                                    <button
                                        type="button"
                                        onClick={() => toggleSidebar('menu')}
                                        className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                        aria-label={gt('menuButton')}
                                    >
                                        <HiOutlineMenu className="w-5 h-5 xl:w-6 xl:h-6" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleSidebar('times')}
                                        className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                        aria-label={gt('timesButton')}
                                    >
                                        <MdOutlineAccessTime className="w-5 h-5 xl:w-6 xl:h-6" />
                                    </button>
                                    <a
                                        href={uploadService.getFileUrl(
                                            'MITTAGSMENUS'
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-white hover:bg-white hover:text-black transition-colors p-2 rounded-full"
                                        aria-label={gt('menuLinkButton')}
                                    >
                                        <MdMenuBook className="w-5 h-5 xl:w-6 xl:h-6" />
                                    </a>
                                    <Link
                                        href={`/${locale}/menu`}
                                        className="text-white hover:text-yellow-300 transition-colors font-medium text-sm xl:text-base"
                                    >
                                        {gt('menuText')}
                                    </Link>
                                    <Link
                                        href={`/${locale}/gallery`}
                                        className="text-white hover:text-yellow-300 transition-colors font-medium text-sm xl:text-base"
                                    >
                                        {gt('galleryText')}
                                    </Link>
                                </div>
                                <div className="flex text-center items-center gap-2 xl:gap-3 px-2 xl:px-6">
                                    <Link
                                        href={`/${locale}/orders`}
                                        className="bg-golden-brown hover:bg-white hover:text-golden-brown text-white font-medium py-1.5 px-8 xl:py-4 xl:px-12 rounded-full transition-colors text-sm xl:text-base whitespace-nowrap border-2 border-golden-brown"
                                    >
                                        {gt('order')}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Header + Form + Footer */}
            <div className="w-full lg:w-[55%] lg:h-screen lg:overflow-y-auto flex flex-col">
                {/* Header */}
                <div className="hidden lg:block">
                    <Header
                        onToggleSidebar={toggleLocation}
                        toggleUserMenu={toggleUserMenu}
                        itemsCount={cartItemsCount}
                    />
                </div>
                <div className="lg:hidden">
                    <MobilHeader
                        onToggleSidebar={toggleLocation}
                        toggleUserMenu={toggleUserMenu}
                        itemsCount={cartItemsCount}
                    />
                </div>

                <div className="flex-1 px-6 md:px-12 lg:px-16 xl:px-20 py-10 pt-28 lg:pt-10">
                    {/* Title */}
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-burnt-umber mb-4">
                        {rt('title')}
                    </h2>

                    {/* Description */}
                    <p className="text-gray-600 text-base lg:text-lg mb-8 leading-relaxed">
                        {rt('description')}
                    </p>

                    {/* Address Bar */}
                    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3 mb-8">
                        <div className="flex items-center gap-3">
                            <Send className="w-5 h-5 text-burnt-umber rotate-[-45deg]" />
                            <span className="text-gray-700 text-sm md:text-base">
                                {`${info.street} ${info.streetNo}, ${info.postalCode} ${info.city}, ${info.country}`}
                            </span>
                        </div>
                        <Globe className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Error Message */}
                    {isCreateError && (
                        <div className="text-red-500 text-center mb-4">
                            {createError?.message || t('reservationError')}
                        </div>
                    )}

                    {/* Reservation Form */}
                    <Formik
                        initialValues={initialValues}
                        validationSchema={reservationSchema}
                        onSubmit={handleSubmit}
                        enableReinitialize
                    >
                        {({ values, setFieldValue }) => {
                            const selectedDateAvailability =
                                getReservationDateAvailability(
                                    values.date,
                                    settings,
                                    closedDates
                                );
                            const selectedTimeAvailability =
                                getReservationTimeAvailability(
                                    values.date,
                                    values.time,
                                    settings,
                                    closedDates
                                );
                            const selectionMessage = getSelectionMessage(
                                values.date,
                                selectedDateAvailability,
                                selectedTimeAvailability
                            );
                            const isTimeSelectionDisabled =
                                !values.date ||
                                isAvailabilityLoading ||
                                selectedDateAvailability.isBlocked;
                            const isReservationBlocked =
                                isAvailabilityLoading ||
                                selectedDateAvailability.isBlocked ||
                                selectedTimeAvailability.isBlocked;

                            const handleTimeSelect = (time: string) => {
                                setFieldValue('time', time);
                                setShowTimeSelection(false);
                            };

                            return (
                                <>
                                    <Form className="space-y-5">
                                        {/* Name Fields */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <Field
                                                    name="firstName"
                                                    type="text"
                                                    placeholder={`${t('firstName')}*`}
                                                    className={inputClass}
                                                />
                                                <ErrorMessage
                                                    name="firstName"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Field
                                                    name="lastName"
                                                    type="text"
                                                    placeholder={`${t('lastName')}*`}
                                                    className={inputClass}
                                                />
                                                <ErrorMessage
                                                    name="lastName"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                        </div>

                                        {/* Contact Fields */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <Field
                                                    name="email"
                                                    type="email"
                                                    placeholder={`${t('email')}*`}
                                                    className={inputClass}
                                                />
                                                <ErrorMessage
                                                    name="email"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Field
                                                    name="phone"
                                                    type="tel"
                                                    placeholder={`${t('phone')}*`}
                                                    className={inputClass}
                                                />
                                                <ErrorMessage
                                                    name="phone"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                        </div>

                                        {/* Date and Time */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <Field
                                                    name="date"
                                                    type="date"
                                                    min={getTomorrowDate()}
                                                    placeholder={`${t('reservationDate')}*`}
                                                    className={inputClass}
                                                    onChange={(
                                                        e: React.ChangeEvent<HTMLInputElement>
                                                    ) => {
                                                        setFieldValue(
                                                            'date',
                                                            e.target.value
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
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        !isTimeSelectionDisabled &&
                                                        setShowTimeSelection(
                                                            true
                                                        )
                                                    }
                                                    disabled={
                                                        isTimeSelectionDisabled
                                                    }
                                                    className={`${inputClass} text-left ${
                                                        isTimeSelectionDisabled
                                                            ? 'bg-gray-100 cursor-not-allowed !text-gray-400'
                                                            : 'bg-white hover:bg-gray-50'
                                                    } ${!values.time ? 'text-gray-400' : 'text-gray-800'}`}
                                                >
                                                    {values.time ||
                                                        `${t('selectStartTime')}*`}
                                                </button>
                                                <ErrorMessage
                                                    name="time"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowHoursModal(true)
                                                }
                                                className="flex items-center justify-center gap-2 text-sm font-semibold text-burnt-umber transition-colors hover:text-burnt-umber-hover"
                                            >
                                                <MdOutlineAccessTime className="h-5 w-5" />
                                                {rt('hoursModalButton')}
                                            </button>

                                            {selectionMessage && (
                                                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                                    {selectionMessage}
                                                </div>
                                            )}
                                        </div>

                                        {/* Guests and Special Requests */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <Field
                                                    name="partySize"
                                                    type="number"
                                                    placeholder={`${t('reservationGuests')}*`}
                                                    className={inputClass}
                                                    onChange={(
                                                        e: React.ChangeEvent<HTMLInputElement>
                                                    ) => {
                                                        const raw =
                                                            e.target.value;
                                                        if (raw === '') {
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
                                                        const n = Math.min(
                                                            130,
                                                            Math.max(
                                                                1,
                                                                Number(raw)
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
                                                            ].includes(e.key)
                                                        ) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                />
                                                <ErrorMessage
                                                    name="partySize"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Field
                                                    name="message"
                                                    as="textarea"
                                                    rows={3}
                                                    placeholder={t(
                                                        'specialRequests'
                                                    )}
                                                    className={`${inputClass} resize-none`}
                                                />
                                                <ErrorMessage
                                                    name="message"
                                                    component="div"
                                                    className="text-red-500 text-sm mt-1"
                                                />
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={
                                                    isCreating ||
                                                    isReservationBlocked
                                                }
                                                className="w-full md:w-auto bg-burnt-umber text-white py-3 px-10 rounded-lg font-semibold text-lg hover:bg-burnt-umber-hover focus:outline-none focus:ring-4 focus:ring-burnt-umber/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                                            >
                                                {isCreating
                                                    ? t('submitting')
                                                    : rt('title')}
                                            </button>
                                        </div>
                                    </Form>

                                    <ReservationTimeSelection
                                        isOpen={showTimeSelection}
                                        onClose={() =>
                                            setShowTimeSelection(false)
                                        }
                                        onSelectTime={handleTimeSelect}
                                        selectedDate={values.date}
                                        selectedTime={values.time}
                                    />

                                    <ReservationHoursModal
                                        isOpen={showHoursModal}
                                        onClose={() => setShowHoursModal(false)}
                                        settings={settings}
                                        closedDates={closedDates}
                                    />
                                </>
                            );
                        }}
                    </Formik>
                </div>

                {/* Footer - inside right panel */}
                <Footer onToggleSidebar={() => toggleSidebar('times')} />
            </div>

            {/* Sidebars */}
            <MenuInGreeting
                isOpen={sidebars.menu}
                toggleMenu={() => toggleSidebar('menu')}
                onReservation={handleReservationForMenuButton}
                height={height}
                width={width}
            />
            <TimesSidebar
                isOpen={sidebars.times}
                onToggleSidebar={() => toggleSidebar('times')}
            />
            <LoginQuestion
                onLogin={handleLogin}
                onRegister={handleRegister}
                onContinueWithoutLogin={handleContinueWithoutLogin}
                isOpen={isLoginModalOpen}
                onToggleSidebar={() => setIsLoginModalOpen(false)}
            />
            <DesktopLocationSidebar
                isOpen={isLocationOpen}
                onToggleSidebar={toggleLocation}
            />
            <UserMenu
                isOpen={isUserMenuOpen}
                toggleUserMenu={toggleUserMenu}
                isMobile={width < 1024}
            />
            <PublicSidebar
                isOpen={isPublicSidebarOpen}
                toggleSidebar={(e: MouseEvent) => {
                    e.preventDefault();
                    setPublicSidebarOpen(!isPublicSidebarOpen);
                }}
                onToggleDeliveryZonesModal={(e: MouseEvent) => {
                    e.preventDefault();
                }}
            />
        </div>
    );
}
