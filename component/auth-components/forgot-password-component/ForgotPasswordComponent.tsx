'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/useAuth';
import { createForgotPasswordSchema } from '@/utils/validations/forgot-password-schema';
import { FaEnvelope, FaTimes, FaCheckCircle } from 'react-icons/fa';
import { useFormik } from 'formik';
import { useLocale } from 'next-intl';

interface ForgotPasswordComponentProps {
    isOpen: boolean;
    onClose: () => void;
}

interface FormValues {
    email: string;
}

export default function ForgotPasswordComponent({
    isOpen,
    onClose
}: ForgotPasswordComponentProps) {
    const t = useTranslations();
    const {
        forgotPassword,
        forgotPasswordLoading,
        forgotPasswordSuccess,
        forgotPasswordError
    } = useAuth();
    const locale = useLocale();

    const [isSuccess, setIsSuccess] = useState(false);
    const [submittedEmail, setSubmittedEmail] = useState('');

    const forgotPasswordSchema = createForgotPasswordSchema(t);

    const formik = useFormik<FormValues>({
        initialValues: {
            email: ''
        },
        validationSchema: forgotPasswordSchema,
        onSubmit: (values) => {
            setSubmittedEmail(values.email);
            const email = values.email.trim();
            forgotPassword({ email, locale });
        }
    });

    // Destructure stable refs to avoid using entire formik object in deps
    const { resetForm, setFieldError } = formik;

    // Reset form when modal closes
    useEffect(() => {
        if (!isOpen) {
            setIsSuccess(false);
            setSubmittedEmail('');
            resetForm();
        }
    }, [isOpen, resetForm]);

    // Handle success state
    useEffect(() => {
        if (forgotPasswordSuccess) {
            const timeout = setTimeout(() => {
                setIsSuccess(true);
            }, 2000);
            return () => clearTimeout(timeout);
        }
    }, [forgotPasswordSuccess]);

    // // Normalize error into a string and show on the email field
   

    useEffect(() => {
        if (forgotPasswordError) {
            const timeout = setTimeout(() => {
                setFieldError('email', forgotPasswordError.message);
            }, 200);
            return () => clearTimeout(timeout);
        }
    }, [forgotPasswordError, setFieldError]);

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={handleBackdropClick}
        >
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {isSuccess
                            ? t('forgotPasswordPage.successTitle')
                            : t('forgotPasswordPage.title')}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 cursor-pointer hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <FaTimes className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {isSuccess ? (
                        // Success State
                        <div className="text-center">
                            <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-green-100 mb-4">
                                <FaCheckCircle className="h-8 w-8 text-green-600" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                {t('forgotPasswordPage.successTitle')}
                            </h3>
                            <p className="text-sm text-gray-600 mb-6">
                                {t('forgotPasswordPage.successMessage', {
                                    email: submittedEmail
                                })}
                            </p>
                            <button
                                onClick={onClose}
                                className="w-full py-3 px-4 bg-light-brown cursor-pointer hover:bg-light-brown-hover text-white font-medium rounded-lg transition-colors"
                            >
                                {t('forgotPasswordPage.closeButton')}
                            </button>
                        </div>
                    ) : (
                        // Form State
                        <>
                            <div className="text-center mb-6">
                                <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-light-brown mb-4">
                                    <FaEnvelope className="h-6 w-6 text-white" />
                                </div>
                                <p className="text-sm text-gray-600">
                                    {t('forgotPasswordPage.subtitle')}
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-sm font-medium text-gray-700 mb-2"
                                    >
                                        {t(
                                            'forgotPasswordPage.fields.email.label'
                                        )}
                                    </label>
                                    <div className="relative">
                                        <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={formik.values.email}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    formik.handleSubmit();
                                                }
                                            }}
                                            className={`w-full pl-10 pr-4 py-3 border ${
                                                formik.errors.email &&
                                                formik.touched.email
                                                    ? 'border-red-300'
                                                    : 'border-gray-300'
                                            } rounded-lg focus:outline-none focus:ring-2 focus:ring-burnt-umber focus:border-transparent transition-all duration-200`}
                                            placeholder={t(
                                                'forgotPasswordPage.fields.email.placeholder'
                                            )}
                                            autoComplete="email"
                                        />
                                    </div>
                                    {formik.touched.email &&
                                        formik.errors.email && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {forgotPasswordError
                                                    ? `${formik.errors.email}`
                                                    : formik.errors.email}
                                            </p>
                                        )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => formik.handleSubmit()}
                                    disabled={forgotPasswordLoading}
                                    className="w-full py-3 px-4 bg-light-brown cursor-pointer hover:bg-light-brown-hover disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center"
                                >
                                    {forgotPasswordLoading ? (
                                        <div className="flex items-center">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            {t('forgotPasswordPage.sending')}
                                        </div>
                                    ) : (
                                        t('forgotPasswordPage.submitButton')
                                    )}
                                </button>
                            </div>

                            {/* Back to Login */}
                            <div className="mt-6 text-center">
                                <button
                                    onClick={onClose}
                                    className="text-sm text-burnt-umber hover:text-burnt-umber-hover cursor-pointer transition-colors"
                                >
                                    {t('forgotPasswordPage.backToLogin')}
                                </button>
                            </div>

                            {/* Security Info */}
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <p className="text-xs text-burnt-umber">
                                    {t('forgotPasswordPage.securityInfo')}
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
