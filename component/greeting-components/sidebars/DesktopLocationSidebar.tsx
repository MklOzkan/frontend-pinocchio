import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { IoClose, IoPhonePortraitOutline } from 'react-icons/io5';
import { HiLocationMarker } from 'react-icons/hi';
import { FaPhone, FaEnvelope, FaRegEnvelope } from 'react-icons/fa';
import { FaLocationDot, FaMapLocationDot } from 'react-icons/fa6';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';
import { FiPhone } from 'react-icons/fi';
import { BsGeoAlt } from 'react-icons/bs';

interface SidebarProps {
    isOpen: boolean;
    onToggleSidebar: (e: React.MouseEvent) => void;
}

export default function DesktopLocationSidebar({
    isOpen,
    onToggleSidebar
}: SidebarProps) {
    const t = useTranslations('timeSidebar');
    const { info, hasInfo } = useRestaurantInfo();

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Handle backdrop click
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onToggleSidebar(e);
        }
    };

    // Handle call phone
    const handlePhoneCall = (phone: string) => {
        window.location.href = `tel:${phone}`;
    };

    // Handle send email
    const handleEmail = (email: string) => {
        window.location.href = `mailto:${email}`;
    };

    return (
        <>
            {/* Backdrop overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-100 transition-opacity duration-300"
                    onClick={handleBackdropClick}
                ></div>
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-2 w-75 xs:w-80 sm:w-96 h-[calc(100vh-20px)] bg-white transform ${
                    isOpen
                        ? 'translate-x-0 right-2'
                        : 'translate-x-full right-0'
                } transition-transform duration-800 ease-in-out z-100 rounded-xl overflow-hidden flex flex-col`}
            >
                {/* Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-2 md:p-4 border-b border-gray-200 bg-light-brown text-white rounded-t-xl">
                    <div className="flex items-center gap-3">
                        <HiLocationMarker size={24} />
                        <h2 className="text-md md:text-xl font-bold">
                            {t('location&contact')}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onToggleSidebar}
                        className="p-2 hover:bg-amber-800 rounded-full transition-colors text-sm md:text-base"
                        aria-label="Close sidebar"
                    >
                        <IoClose size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto pb-8">
                    {!hasInfo ? (
                        <div className="p-6 text-center text-gray-500">
                            <p className="text-sm">{t('noInfoAvailable') ?? 'Kontaktinformationen werden bald verfügbar sein.'}</p>
                        </div>
                    ) : (
                        <>
                            {/* Restaurant Address */}
                            <div className="p-4 md:p-6 border-b border-gray-100">
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        {info.restaurantName && (
                                            <div className="flex  mb-6 items-center w-full justify-center border-b-2 border-light-brown py-2 rounded-xl shadow-xs shadow-light-brown">
                                                <h3 className="text-md md:text-lg font-semibold text-gray-800 text-center">
                                                    {info.restaurantName}
                                                </h3>
                                            </div>
                                        )}
                                        {(info.street || info.city) && (
                                            <div className="flex items-start gap-5">
                                                <div className="flex-shrink-0 w-10 h-10 bg-light-brown rounded-full flex items-center justify-center">
                                                    <BsGeoAlt
                                                        className="text-white"
                                                        size={20}
                                                    />
                                                </div>
                                                <p className="text-gray-600 leading-relaxed text-sm md:text-base text-start">
                                                    {info.street}{' '}
                                                    {info.streetNo}
                                                    <br />
                                                    {info.postalCode}{' '}
                                                    {info.city}
                                                    <br />
                                                    {info.country}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            {(info.phone || info.email) && (
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex  mb-6 items-center w-full justify-center border-b-2 border-light-brown py-2 rounded-xl shadow-xs shadow-light-brown">
                                        <h3 className="text-md md:text-lg font-semibold text-gray-800 text-center">
                                            {t('contactInfo')}
                                        </h3>
                                    </div>

                                    <div className="space-y-4">
                                        {/* Phone */}
                                        {info.phone && (
                                            <div className="flex items-center gap-4">
                                                <div
                                                    onClick={() =>
                                                        handlePhoneCall(info.phone)
                                                    }
                                                    className="flex-shrink-0 w-10 h-10 bg-light-brown rounded-full flex items-center justify-center"
                                                >
                                                    <FiPhone
                                                        className="text-white "
                                                        size={16}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handlePhoneCall(info.phone)
                                                        }
                                                        className="text-gray-800 hover:text-green-600 font-medium transition-colors"
                                                    >
                                                        {info.phone}
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Email */}
                                        {info.email && (
                                            <div className="flex items-center gap-5">
                                                <div className="flex-shrink-0 w-10 h-10 bg-light-brown rounded-full flex items-center justify-center">
                                                    <FaRegEnvelope
                                                        className="text-white "
                                                        size={16}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleEmail(info.email)
                                                        }
                                                        className="text-gray-800 hover:text-red-600 font-medium transition-colors"
                                                    >
                                                        {info.email}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Map Embed */}
                            {info.googleMapsEmbedUrl && (
                                <div className="p-6">
                                    <div className="flex  mb-6 items-center w-full justify-center border-b-2 border-light-brown py-2 rounded-xl shadow-xs shadow-light-brown">
                                        <h3 className="text-md md:text-lg font-semibold text-gray-800 text-center">
                                            {t('findUs')}
                                        </h3>
                                    </div>
                                    <div className="relative h-64  xs:h-75 bg-gray-200 rounded-lg overflow-hidden">
                                        <iframe
                                            src={info.googleMapsEmbedUrl}
                                            width="100%"
                                            height="100%"
                                            allowFullScreen
                                            referrerPolicy="no-referrer-when-downgrade"
                                            title="Restaurant Location"
                                        />
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </aside>
        </>
    );
}
