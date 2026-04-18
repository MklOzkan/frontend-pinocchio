'use client';

import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useTranslations } from 'next-intl';
import {
    createChangePasswordSchema,
    createChangePasswordIfHasPasswordSchema
} from '@/utils/validations/change-password-schema';
import { FaEye, FaEyeSlash, FaSpinner } from 'react-icons/fa';
import { getPasswordStrength } from '@/utils/functions/check-password-strength';
import { useAuth } from '@/hooks/useAuth';
import { useLocale } from 'next-intl';
import { useRequireAuth } from '@/hooks/useRequireAuth';

interface FormValues {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export default function ChangePassword() {
    const { data: session, status } = useRequireAuth();
    const {
        changePassword,
        changePasswordIsError,
        changePasswordError,
        changePasswordLoading,
        setPassword,
        setPasswordIsError,
        setPasswordError,
        setPasswordLoading
    } = useAuth();
    const t = useTranslations('changePasswordPage');
    const locale = useLocale();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const changePasswordSchema = createChangePasswordSchema(t);
    const hasPassword = session?.hasPassword;
    const securityToken = session?.user?.securityToken;
    const formik = useFormik({
        initialValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        },
        validationSchema: hasPassword
            ? createChangePasswordIfHasPasswordSchema(t)
            : changePasswordSchema,
        onSubmit: (values) => {
            if (hasPassword) {
                changePassword({
                    changePasswordDto: {
                        currentPassword: values.currentPassword,
                        newPassword: values.newPassword
                    },
                    locale
                });
            } else {
                setPassword({
                    setPasswordDto: {
                        newPassword: values.newPassword,
                        securityToken: securityToken || '' // Assuming securityToken is handled elsewhere
                    },
                    locale
                });
            }
        }
    });

    const passwordStrength = getPasswordStrength(formik.values.newPassword, t);

    const toggleShow = (key: string) => {
        if (key === 'newPassword') {
            setShowPassword(!showPassword);
        } else if (key === 'confirmPassword') {
            setShowConfirmPassword(!showConfirmPassword);
        } else if (key === 'currentPassword') {
            setShowCurrentPassword(!showCurrentPassword);
        }
    };

    if (status === 'loading') {
        return (
            <div className="flex justify-center items-center h-64">
                <FaSpinner className="animate-spin text-4xl" />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6">
            <div className="max-w-2xl flex flex-col gap-8 mx-auto">
                <h1 className="text-2xl font-bold">
                    {hasPassword ? t('title') : t('setPasswordTitle')}
                </h1>
                {(changePasswordIsError || setPasswordIsError) && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                        {changePasswordError?.message ||
                            setPasswordError?.message ||
                            t('errorOccurred')}
                    </div>
                )}
                <div>
                    <form
                        className="flex flex-col gap-5"
                        onSubmit={formik.handleSubmit}
                    >
                        {hasPassword && (
                            <div className="mb-2 relative">
                                <label
                                    htmlFor="currentPassword"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    <input
                                        type={
                                            showCurrentPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        id="currentPassword"
                                        name="currentPassword"
                                        placeholder={t(
                                            'fields.currentPassword.placeholder'
                                        )}
                                        onChange={formik.handleChange}
                                        value={formik.values.currentPassword}
                                        className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm shadow-black p-2 md:p-3"
                                    />
                                    <span
                                        className="absolute right-2 top-3.5 md:top-4.5 cursor-pointer"
                                        onClick={() =>
                                            toggleShow('currentPassword')
                                        }
                                    >
                                        {showCurrentPassword ? (
                                            <FaEyeSlash size={18} />
                                        ) : (
                                            <FaEye size={18} />
                                        )}
                                    </span>
                                </label>
                                {formik.touched[
                                    'currentPassword' as keyof FormValues
                                ] &&
                                    formik.errors[
                                        'currentPassword' as keyof FormValues
                                    ] && (
                                        <div className="text-red-500 text-xs mt-2">
                                            {
                                                formik.errors[
                                                    'currentPassword' as keyof FormValues
                                                ]
                                            }
                                        </div>
                                    )}
                            </div>
                        )}
                        <div className="mb-2 relative">
                            <label
                                htmlFor="newPassword"
                                className="block text-sm font-medium text-gray-700"
                            >
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="newPassword"
                                    name="newPassword"
                                    placeholder={t(
                                        'fields.newPassword.placeholder'
                                    )}
                                    onChange={formik.handleChange}
                                    value={formik.values.newPassword}
                                    className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm shadow-black p-2 md:p-3"
                                />
                                <span
                                    className="absolute right-2 top-3.5 md:top-4.5 cursor-pointer"
                                    onClick={() => toggleShow('newPassword')}
                                >
                                    {showPassword ? (
                                        <FaEyeSlash size={18} />
                                    ) : (
                                        <FaEye size={18} />
                                    )}
                                </span>
                            </label>
                            {formik.touched[
                                'newPassword' as keyof FormValues
                            ] &&
                                formik.errors[
                                    'newPassword' as keyof FormValues
                                ] && (
                                    <div className="text-red-500 text-xs mt-2">
                                        {
                                            formik.errors[
                                                'newPassword' as keyof FormValues
                                            ]
                                        }
                                    </div>
                                )}
                            {formik.values.newPassword && (
                                <div className="mt-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-500">
                                            {t('passwordStrength.label')}:
                                        </span>
                                        <span className="text-xs capitalize font-medium">
                                            {passwordStrength.strength}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1">
                                        <div
                                            className={`h-1 rounded-full transition-all duration-300 ${passwordStrength.color} ${'width-' + passwordStrength.width}`}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="mb-2 relative">
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-medium text-gray-800"
                            >
                                <input
                                    type={
                                        showConfirmPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    placeholder={t(
                                        'fields.confirmNewPassword.placeholder'
                                    )}
                                    onChange={formik.handleChange}
                                    value={formik.values.confirmPassword}
                                    className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm shadow-black p-2 md:p-3"
                                />
                                <span
                                    className="absolute right-2 top-3.5 md:top-4.5 cursor-pointer"
                                    onClick={() =>
                                        toggleShow('confirmPassword')
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <FaEyeSlash size={18} />
                                    ) : (
                                        <FaEye size={18} />
                                    )}
                                </span>
                            </label>
                            {formik.touched[
                                'confirmPassword' as keyof FormValues
                            ] &&
                                formik.errors[
                                    'confirmPassword' as keyof FormValues
                                ] && (
                                    <div className="text-red-500 text-xs mt-2">
                                        {
                                            formik.errors[
                                                'confirmPassword' as keyof FormValues
                                            ]
                                        }
                                    </div>
                                )}
                        </div>
                        <div className="flex justify-center md:justify-end mt-4">
                            <button
                                type="submit"
                                className="w-full sm:w-auto sm:min-w-md px-4 py-4 bg-light-brown text-white rounded-xl text-center hover:bg-light-brown-hover md:text-lg"
                            >
                                {changePasswordLoading || setPasswordLoading ? (
                                    <FaSpinner className="animate-spin text-center " />
                                ) : (
                                    t('submitButton')
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
