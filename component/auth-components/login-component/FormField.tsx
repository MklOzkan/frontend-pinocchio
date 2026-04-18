import React, { useState } from 'react';
import { IoEyeOffOutline, IoEyeOutline } from 'react-icons/io5';
import { FormFieldProps } from '@/types/auth-types';
import ForgotPasswordComponent from '@/component/auth-components/forgot-password-component/ForgotPasswordComponent';
import { useLoginForm } from './useLoginForm';

export const FormField = ({
    loginFields,
    handleSubmit,
    state,
    loginError,
    loading
}: FormFieldProps) => {
    const {
        t,
        formValues,
        showPassword,
        isFormValid,
        handleInputChange,
        togglePasswordVisibility
    } = useLoginForm(loginFields);
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    return (
        <form onSubmit={handleSubmit} className="w-full bg-white">
            {loginFields.map((field, index) => (
                <div
                    key={index}
                    className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center border-0 border-b-2 border-gray-400 bg-transparent focus-within:border-burnt-umber transition-colors"
                >
                    <label
                        htmlFor={field.name}
                        className="hidden sm:block sm:min-w-[120px] text-sm sm:text-base font-medium text-burnt-umber mb-1 sm:mb-0"
                    >
                        {t(field.label)}
                    </label>
                    <div className="w-full relative">
                        <input
                            type={
                                field.type === 'password' && showPassword
                                    ? 'text'
                                    : field.type
                            }
                            name={field.name}
                            id={field.name}
                            value={formValues[field.name] || ''}
                            onChange={handleInputChange}
                            placeholder={`${t(field.name)} *`}
                            autoComplete={field.autoComplete}
                            className="min-h-10 sm:min-h-12 block w-full focus:outline-none px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder-gray-500 sm:placeholder-black bg-transparent transition-colors"
                            suppressHydrationWarning
                        />
                        {/* Eye icon for password field */}
                        {field.type === 'password' && (
                            <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none p-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                                aria-label={
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                                suppressHydrationWarning={true}
                            >
                                {showPassword ? (
                                    <IoEyeOffOutline className="w-5 h-5 sm:w-6 sm:h-6" />
                                ) : (
                                    <IoEyeOutline className="w-5 h-5 sm:w-6 sm:h-6" />
                                )}
                            </button>
                        )}
                    </div>
                </div>
            ))}

            <div className="flex justify-end items-center mb-3 sm:mb-4 mt-2">
                <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-burnt-umber hover:text-burnt-umber-hover text-xs sm:text-sm hover:font-bold transition-colors underline underline-offset-4"
                >
                    {t('forgotPassword')}
                </button>
            </div>

            {(state?.message || loginError) && (
                <div className="inline-flex w-full items-center justify-center text-red-600 text-xs sm:text-sm mb-3 sm:mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    {state?.message ||
                        t(`errors.${loginError?.message}`) ||
                        'An error occurred. Please try again.'}
                </div>
            )}

            <button
                type="submit"
                disabled={loading || !isFormValid}
                className="w-full bg-light-brown hover:bg-light-brown-hover disabled:bg-light-brown/60 text-white font-medium sm:font-bold py-2.5 sm:py-3 px-4 rounded-full sm:rounded-[20px] focus:outline-none focus:ring-2 focus:ring-burnt-umber focus:ring-offset-2 transition-colors cursor-pointer disabled:cursor-not-allowed text-sm sm:text-base"
            >
                {loading ? (
                    <span className="flex items-center justify-center">
                        <svg
                            className="animate-spin -ml-1 mr-2 sm:mr-3 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            ></circle>
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                        </svg>
                        <span className="text-xs sm:text-sm">
                            {t('loading')}
                        </span>
                    </span>
                ) : (
                    t('login')
                )}
            </button>

            {/* Forgot Password Modal */}
            {showForgotPassword && (
                <ForgotPasswordComponent
                    isOpen={showForgotPassword}
                    onClose={() => setShowForgotPassword(false)}
                />
            )}
        </form>
    );
};
