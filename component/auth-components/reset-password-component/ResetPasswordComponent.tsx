'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/useAuth';
import { createResetPasswordSchema } from '@/utils/validations/reset-password-schema';
import { FaEye, FaEyeSlash, FaLock, FaCheckCircle } from 'react-icons/fa';
import { getPasswordStrength } from '@/utils/functions/check-password-strength';

interface ResetPasswordComponentProps {
    token: string;
    email: string;
}

interface FormData {
    password: string;
    confirmPassword: string;
}

interface FormErrors {
    password?: string;
    confirmPassword?: string;
    general?: string;
}

export default function ResetPasswordComponent({
    token,
    email
}: ResetPasswordComponentProps) {
    const t = useTranslations('resetPasswordPage');
    const { resetPassword, resetPasswordLoading, resetPasswordError } =
        useAuth();

    const [formData, setFormData] = useState<FormData>({
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const resetPasswordSchema = createResetPasswordSchema(t);

    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const validateForm = async (): Promise<boolean> => {
        try {
            await resetPasswordSchema.validate(formData, { abortEarly: false });
            setErrors({});
            return true;
        } catch (validationErrors: any) {
            const newErrors: FormErrors = {};
            validationErrors.inner?.forEach((error: any) => {
                if (error.path) {
                    newErrors[error.path as keyof FormErrors] = error.message;
                }
            });
            setErrors(newErrors);
            return false;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const isValid = await validateForm();
        if (!isValid) return;

        try {
            resetPassword({ token, newPassword: formData.password });
        } catch (error) {
            console.error('Reset password error:', error);
        }
    };

    const passwordStrength = getPasswordStrength(formData.password, t);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                {/* Header */}
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
                        <FaLock className="h-6 w-6 text-blue-600" />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        {t('title')}
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        {t('subtitle')}{' '}
                        <span className="font-medium text-blue-600">
                            {email}
                        </span>
                    </p>
                </div>

                {/* Form */}
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* New Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                {t('fields.password.label')}
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'password',
                                            e.target.value
                                        )
                                    }
                                    className={`appearance-none relative block w-full px-3 py-3 border ${
                                        errors.password
                                            ? 'border-red-300'
                                            : 'border-gray-300'
                                    } placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                                    placeholder={t(
                                        'fields.password.placeholder'
                                    )}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? (
                                        <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    ) : (
                                        <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    )}
                                </button>
                            </div>
                            {formData.password && (
                                <div className="mt-2 space-y-2">
                                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                                        <span>
                                            {t('passwordStrength.label')}
                                        </span>
                                        <span className="capitalize font-medium">
                                            {passwordStrength.strength}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                        <div
                                            className={`h-1.5 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                                            style={{
                                                width: passwordStrength.width
                                            }}
                                        ></div>
                                    </div>

                                    {/* Password Criteria Checklist */}
                                    <div className="grid grid-cols-1 gap-1 text-xs">
                                        <div
                                            className={`flex items-center ${
                                                passwordStrength.criteria
                                                    ?.length
                                                    ? 'text-green-600'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            <span className="mr-1">
                                                {passwordStrength.criteria
                                                    ?.length
                                                    ? '✓'
                                                    : '○'}
                                            </span>
                                            At least 8 characters
                                        </div>
                                        <div
                                            className={`flex items-center ${
                                                passwordStrength.criteria
                                                    ?.uppercase
                                                    ? 'text-green-600'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            <span className="mr-1">
                                                {passwordStrength.criteria
                                                    ?.uppercase
                                                    ? '✓'
                                                    : '○'}
                                            </span>
                                            Uppercase letter (A-Z)
                                        </div>
                                        <div
                                            className={`flex items-center ${
                                                passwordStrength.criteria
                                                    ?.lowercase
                                                    ? 'text-green-600'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            <span className="mr-1">
                                                {passwordStrength.criteria
                                                    ?.lowercase
                                                    ? '✓'
                                                    : '○'}
                                            </span>
                                            Lowercase letter (a-z)
                                        </div>
                                        <div
                                            className={`flex items-center ${
                                                passwordStrength.criteria
                                                    ?.digits
                                                    ? 'text-green-600'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            <span className="mr-1">
                                                {passwordStrength.criteria
                                                    ?.digits
                                                    ? '✓'
                                                    : '○'}
                                            </span>
                                            Number (0-9)
                                        </div>
                                        <div
                                            className={`flex items-center ${
                                                passwordStrength.criteria
                                                    ?.special
                                                    ? 'text-green-600'
                                                    : 'text-gray-400'
                                            }`}
                                        >
                                            <span className="mr-1">
                                                {passwordStrength.criteria
                                                    ?.special
                                                    ? '✓'
                                                    : '○'}
                                            </span>
                                            Special character (!@#$%^&*)
                                        </div>
                                    </div>
                                </div>
                            )}
                            {errors.password && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                {t('fields.confirmPassword.label')}
                            </label>
                            <div className="relative">
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    value={formData.confirmPassword}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'confirmPassword',
                                            e.target.value
                                        )
                                    }
                                    className={`appearance-none relative block w-full px-3 py-3 border ${
                                        errors.confirmPassword
                                            ? 'border-red-300'
                                            : 'border-gray-300'
                                    } placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200`}
                                    placeholder={t(
                                        'fields.confirmPassword.placeholder'
                                    )}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    ) : (
                                        <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    )}
                                </button>
                                {formData.confirmPassword &&
                                    formData.password ===
                                        formData.confirmPassword && (
                                        <FaCheckCircle className="absolute inset-y-0 right-10 flex items-center h-5 w-5 text-green-500 mt-3" />
                                    )}
                            </div>
                            {errors.confirmPassword && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.confirmPassword}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div>
                        <button
                            type="submit"
                            disabled={
                                resetPasswordLoading ||
                                !formData.password ||
                                !formData.confirmPassword
                            }
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        >
                            {resetPasswordLoading ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    {t('submitting')}
                                </div>
                            ) : (
                                t('submitButton')
                            )}
                        </button>
                    </div>

                    {/* Security Info */}
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                        <div className="flex">
                            <FaLock className="h-5 w-5 text-blue-400 mt-0.5" />
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-blue-800">
                                    {t('securityInfo.title')}
                                </h3>
                                <p className="mt-1 text-sm text-blue-700">
                                    {t('securityInfo.description')}
                                </p>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
