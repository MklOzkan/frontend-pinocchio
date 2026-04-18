'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useFormik } from 'formik';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
    HiOutlineMail,
    HiOutlineUser,
    HiOutlinePhone,
    HiOutlinePaperAirplane,
    HiOutlineRefresh,
    HiOutlineClock,
    HiOutlineLocationMarker,
    HiOutlineChat,
    HiOutlineCheckCircle,
    HiOutlineExclamationCircle
} from 'react-icons/hi';
import {
    createContactSchema,
    ContactFormValues
} from '@/schemas/contact-schemas';
import { useContact } from '@/hooks/useContact';
import { swConfirm } from '@/utils/swal';
import { CreateContact } from '@/types/contact-type';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';
import { usersService } from '@/services/usersService';
import { UserResponse } from '@/types/user-types';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function ContactPage() {
    const { customerId, isAuthenticated, status } = useAppAuth();
    const locale = useLocale();
    const t = useTranslations('contactPage');

    const { info } = useRestaurantInfo();

    const {
        sendFeedback,
        isSendFeedbackLoading,
        isSendFeedbackSuccess,
        isSendFeedbackError,
        errorSendFeedback
    } = useContact();

    const [apiError, setApiError] = useState<string | null>(null);

    const userId = customerId ?? undefined;

    // Fetch user data with React Query (cached + no useEffect needed)
    const { data: userData } = useQuery<UserResponse, Error>({
        queryKey: ['user', userId, status],
        queryFn: () => usersService.getUser(),
        enabled: !!userId && isAuthenticated
    });

    // Memoize schema to prevent recreation on every render
    const validationSchema = useMemo(() => createContactSchema(t), [t]);

    // Initial values with user data (if available)
    const initialValues: ContactFormValues = useMemo(
        () => ({
            userEmail: userData?.email || '',
            userFirstName: userData?.firstName || '',
            userLastName: userData?.lastName || '',
            userPhone: userData?.phone || '',
            subject: '',
            message: ''
        }),
        [userData]
    );

    const formik = useFormik<ContactFormValues>({
        initialValues,
        enableReinitialize: true, // Re-initialize when userData changes
        validationSchema,
        validateOnMount: true,
        validateOnBlur: true,
        validateOnChange: true,
        onSubmit: async (values) => {
            setApiError(null);

            // Show confirmation dialog
            const result = await swConfirm(
                t('confirmTitle'),
                'question',
                t('confirmQuestion'),
                t('confirmButton'),
                t('cancelButton')
            );

            if (result.isConfirmed) {
                const dto = {
                    userEmail: values.userEmail,
                    userFirstName: values.userFirstName,
                    userLastName: values.userLastName,
                    userPhone: values.userPhone,
                    subject: values.subject,
                    message: values.message
                } as CreateContact;
                const formData = new FormData();
                formData.append('dto', JSON.stringify(dto));

                sendFeedback({ formData, locale });
            }
        }
    });

    // Handle success - reset form (initialValues will auto-fill user data via enableReinitialize)
    useEffect(() => {
        if (isSendFeedbackSuccess) {
            formik.resetForm();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSendFeedbackSuccess]);

    // Handle error
    useEffect(() => {
        if (isSendFeedbackError && errorSendFeedback) {
            setApiError(
                (errorSendFeedback as Error).message || t('errorMessage')
            );
        }
    }, [isSendFeedbackError, errorSendFeedback, t]);

    const handleClearForm = () => {
        setApiError(null);
        formik.resetForm(); // Will use initialValues which already contains userData
    };

    const getFieldError = (fieldName: keyof ContactFormValues) => {
        return formik.touched[fieldName] && formik.errors[fieldName]
            ? formik.errors[fieldName]
            : null;
    };

    const subjectLength = formik.values.subject.length;
    const messageLength = formik.values.message.length;

    return (
        <main className="min-h-screen pb-12 md:pb-none  md:py-12  px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
                        {t('title')}
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                        {t('subtitle')}
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    {/* Contact Info Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="lg:col-span-1"
                    >
                        <div className="bg-white rounded-2xl p-8 text-gray-800 h-full border border-light-brown shadow-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-black/5 rounded-full flex items-center justify-center">
                                    <HiOutlineChat className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-bold">
                                    {t('infoSection.title')}
                                </h2>
                            </div>

                            <p className="text-black/90 mb-8 leading-relaxed">
                                {t('infoSection.description')}
                            </p>

                            <div className="space-y-6">
                                {/* Response Time */}
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-black/5 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <HiOutlineClock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-black/80 text-sm">
                                            {t('infoSection.responseTime')}
                                        </p>
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="border-t border-black/20 my-6"></div>

                                {/* Alternative Contact */}
                                <div>
                                    <p className="text-black/70 text-sm mb-4">
                                        {t('infoSection.alternativeContact')}
                                    </p>

                                    <div className="space-y-3">
                                        {info.email ? (
                                            <a
                                                href={`mailto:${info.email}`}
                                                className="flex items-center gap-3 text-black hover:text-amber-200 transition-colors group"
                                            >
                                                <div className="w-8 h-8 bg-black/5 rounded-lg flex items-center justify-center group-hover:bg-black/10 transition-colors">
                                                    <HiOutlineMail className="w-4 h-4" />
                                                </div>
                                                <span>{info.email}</span>
                                            </a>
                                        ) : (
                                            <p className="text-black/50 text-sm italic">
                                                {t('infoSection.noEmail') ??
                                                    'E-Mail wird bald verfügbar sein.'}
                                            </p>
                                        )}

                                        {info.phone ? (
                                            <a
                                                href={`tel:${info.phone}`}
                                                className="flex items-center gap-3 text-black hover:text-amber-200 transition-colors group"
                                            >
                                                <div className="w-8 h-8 bg-black/5 rounded-lg flex items-center justify-center group-hover:bg-black/10 transition-colors">
                                                    <HiOutlinePhone className="w-4 h-4" />
                                                </div>
                                                <span>{info.phone}</span>
                                            </a>
                                        ) : (
                                            <p className="text-black/50 text-sm italic">
                                                {t('infoSection.noPhone') ??
                                                    'Telefonnummer wird bald verfügbar sein.'}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="border-t border-black/20 my-6"></div>

                                {/* Visit Us */}
                                <div>
                                    <p className="text-black/70 text-sm mb-3">
                                        {t('infoSection.visitUs')}
                                    </p>
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 bg-black/5 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <HiOutlineLocationMarker className="w-4 h-4" />
                                        </div>
                                        <address className="not-italic text-black/90 text-sm leading-relaxed">
                                            {info.street} {info.streetNo}
                                            <br />
                                            {info.postalCode} {info.city}
                                            <br />
                                            {info.country}
                                        </address>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="lg:col-span-2"
                    >
                        <div className="bg-white rounded-2xl px-2 xs:px-8 py-8 shadow-xl border border-light-brown">
                            <form
                                onSubmit={formik.handleSubmit}
                                className="space-y-6"
                            >
                                {/* Name Fields Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* First Name */}
                                    <div>
                                        <label
                                            htmlFor="userFirstName"
                                            className="block text-sm font-medium text-gray-700 mb-2"
                                        >
                                            {t('formData.userFirstName')}
                                            <span className="text-gray-400 font-normal ml-1">
                                                {t('optional')}
                                            </span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <HiOutlineUser className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                id="userFirstName"
                                                name="userFirstName"
                                                type="text"
                                                value={
                                                    formik.values
                                                        .userFirstName || ''
                                                }
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none ${
                                                    getFieldError(
                                                        'userFirstName'
                                                    )
                                                        ? 'border-red-300 bg-red-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                                placeholder="John"
                                            />
                                        </div>
                                        <AnimatePresence>
                                            {getFieldError('userFirstName') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError(
                                                        'userFirstName'
                                                    )}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Last Name */}
                                    <div>
                                        <label
                                            htmlFor="userLastName"
                                            className="block text-sm font-medium text-gray-700 mb-2"
                                        >
                                            {t('formData.userLastName')}
                                            <span className="text-gray-400 font-normal ml-1">
                                                {t('optional')}
                                            </span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <HiOutlineUser className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                id="userLastName"
                                                name="userLastName"
                                                type="text"
                                                value={
                                                    formik.values
                                                        .userLastName || ''
                                                }
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none ${
                                                    getFieldError(
                                                        'userLastName'
                                                    )
                                                        ? 'border-red-300 bg-red-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                                placeholder="Doe"
                                            />
                                        </div>
                                        <AnimatePresence>
                                            {getFieldError('userLastName') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError(
                                                        'userLastName'
                                                    )}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Email & Phone Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="userEmail"
                                            className="block text-sm font-medium text-gray-700 mb-2"
                                        >
                                            {t('formData.userEmail')}{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <HiOutlineMail className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                id="userEmail"
                                                name="userEmail"
                                                type="email"
                                                value={formik.values.userEmail}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none ${
                                                    getFieldError('userEmail')
                                                        ? 'border-red-300 bg-red-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                                placeholder="john@example.com"
                                            />
                                            {formik.values.userEmail &&
                                                !getFieldError('userEmail') && (
                                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                                        <HiOutlineCheckCircle className="h-5 w-5 text-green-500" />
                                                    </div>
                                                )}
                                        </div>
                                        <AnimatePresence>
                                            {getFieldError('userEmail') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError('userEmail')}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label
                                            htmlFor="userPhone"
                                            className="block text-sm font-medium text-gray-700 mb-2"
                                        >
                                            {t('formData.userPhone')}
                                            <span className="text-gray-400 font-normal ml-1">
                                                {t('optional')}
                                            </span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <HiOutlinePhone className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                id="userPhone"
                                                name="userPhone"
                                                type="tel"
                                                value={
                                                    formik.values.userPhone ||
                                                    ''
                                                }
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none ${
                                                    getFieldError('userPhone')
                                                        ? 'border-red-300 bg-red-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                                placeholder="+41 123 456 789"
                                            />
                                        </div>
                                        <AnimatePresence>
                                            {getFieldError('userPhone') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError('userPhone')}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Subject */}
                                <div>
                                    <label
                                        htmlFor="subject"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        {t('formData.subject')}{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id="subject"
                                        name="subject"
                                        type="text"
                                        value={formik.values.subject}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none ${
                                            getFieldError('subject')
                                                ? 'border-red-300 bg-red-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                        placeholder={t(
                                            'formData.subjectPlaceholder'
                                        )}
                                    />
                                    <div className="flex justify-between items-center mt-1.5">
                                        <AnimatePresence>
                                            {getFieldError('subject') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError('subject')}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                        <span
                                            className={`text-xs ml-auto ${
                                                subjectLength < 10
                                                    ? 'text-gray-400'
                                                    : 'text-green-500'
                                            }`}
                                        >
                                            {subjectLength < 10 ? (
                                                t('charactersMinimum', {
                                                    count: 10 - subjectLength
                                                })
                                            ) : (
                                                <HiOutlineCheckCircle className="w-4 h-4 inline" />
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <label
                                        htmlFor="message"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        {t('formData.message')}{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        rows={6}
                                        value={formik.values.message}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#8b4513]/20 focus:border-[#8b4513] transition-all outline-none resize-none ${
                                            getFieldError('message')
                                                ? 'border-red-300 bg-red-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                        placeholder={t(
                                            'formData.messagePlaceholder'
                                        )}
                                    />
                                    <div className="flex justify-between items-center mt-1.5">
                                        <AnimatePresence>
                                            {getFieldError('message') && (
                                                <motion.p
                                                    initial={{
                                                        opacity: 0,
                                                        y: -5
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    className="text-sm text-red-500 flex items-center gap-1"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                    {getFieldError('message')}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                        <span
                                            className={`text-xs ml-auto ${
                                                messageLength < 50
                                                    ? 'text-gray-400'
                                                    : 'text-green-500'
                                            }`}
                                        >
                                            {messageLength < 50 ? (
                                                t('charactersMinimum', {
                                                    count: 50 - messageLength
                                                })
                                            ) : (
                                                <span className="flex items-center gap-1">
                                                    <HiOutlineCheckCircle className="w-4 h-4" />
                                                    {messageLength}
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* API Error Message */}
                                <AnimatePresence>
                                    {apiError && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3"
                                        >
                                            <HiOutlineExclamationCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-red-700">
                                                {apiError}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Action Buttons */}
                                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                    <button
                                        type="submit"
                                        disabled={
                                            isSendFeedbackLoading ||
                                            !formik.isValid
                                        }
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white transition-all duration-300 ${
                                            isSendFeedbackLoading ||
                                            !formik.isValid
                                                ? 'bg-gray-300 cursor-not-allowed'
                                                : 'bg-light-brown hover:bg-light-brown-hover hover:shadow-lg hover:shadow-[#7b2d26]/25 active:scale-[0.98]'
                                        }`}
                                    >
                                        {isSendFeedbackLoading ? (
                                            <>
                                                <svg
                                                    className="animate-spin h-5 w-5"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                        fill="none"
                                                    />
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                    />
                                                </svg>
                                                {t('sending')}
                                            </>
                                        ) : (
                                            <>
                                                <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
                                                {t('submitButton')}
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleClearForm}
                                        disabled={isSendFeedbackLoading}
                                        className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-gray-600 bg-gray-100 border border-gray-100 hover:bg-gray-200 hover:border hover:border-light-brown-hover hover:shadow-sm hover:shadow-light-brown-hover transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <HiOutlineRefresh className="w-5 h-5" />
                                        {t('clearButton')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </div>
        </main>
    );
}
