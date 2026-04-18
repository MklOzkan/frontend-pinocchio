import React from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FormField } from './FormField';
import { LoginComponentProps } from '@/types/auth-types';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import loginImage from '@/public/assets/images/login_image.jpg';

export const LoginComponent = ({
    loginFields,
    handleSubmit,
    handleProviderLogin,
    state,
    loginError,
    googleError,
    loading
}: LoginComponentProps) => {
    const t = useTranslations();
    const locale = useLocale();
    return (
        <div className="flex flex-col lg:flex-row m-auto py-20 w-full max-w-7xl px-4 sm:px-6 md:px-8 lg:px-10 py-6 sm:py-8 lg:py-10">
            <div className="hidden lg:block w-full lg:w-[45%] aspect-[8/3] lg:aspect-auto bg-gray-600 mb-6 lg:mb-0 lg:mr-5 rounded-2xl overflow-hidden relative">
                <Image
                    src={loginImage}
                    alt="Login Illustration"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 0vw, 45vw"
                    priority
                />
            </div>

            <div className="w-full lg:w-[55%] flex flex-col items-center justify-center">
                <div className="w-full max-w-xl">
                    <div className="flex w-full mb-4 sm:mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-center lg:text-left text-burnt-umber w-full">
                            {t('LOGIN')}
                        </h2>
                    </div>
                    <FormField
                        loginFields={loginFields}
                        handleSubmit={handleSubmit}
                        state={state}
                        loginError={loginError}
                        loading={loading}
                    />

                    {/* Elegant Divider */}
                    <div className="relative my-4 sm:my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300"></div>
                        </div>
                        <div className="relative flex justify-center text-xs sm:text-sm">
                            <span className="px-4 bg-white text-gray-500 font-medium">
                                {t('or')}
                            </span>
                        </div>
                    </div>

                    {/* Social buttons */}
                    <div className="flex flex-col justify-center mt-3 sm:mt-4 gap-3 sm:gap-6">
                        <button
                            type="button"
                            onClick={handleProviderLogin}
                            disabled={loading}
                            suppressHydrationWarning={true}
                            className="flex justify-center items-center gap-3 sm:gap-5 w-full border-2 border-gray-300 bg-white hover:bg-light-brown hover:text-white hover:scale-105 disabled:bg-gray-300 text-dark font-medium sm:font-bold py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-[20px] focus:outline-none focus:shadow-outline transition-all duration-300 ease-in-out cursor-pointer text-sm sm:text-base"
                        >
                            <span className="flex items-center justify-center gap-2">
                                <FcGoogle className="w-6 h-6 sm:w-7 sm:h-7" />
                            </span>
                            {t('loginWithGoogle')}
                        </button>
                    </div>
                    {/* Error Messages */}
                    {googleError && (
                        <div className="flex items-center justify-center text-red-600 text-xs sm:text-sm mt-3 sm:mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            {googleError.message ||
                                'An error occurred during Google login. Please try again.'}
                        </div>
                    )}
                </div>
                <div className="mt-4 sm:mt-6">
                    <p className="text-xs sm:text-sm text-gray-500 text-center">
                        {t('dontHaveAnAccount')}{' '}
                        <Link
                            href={`/${locale}/register`}
                            className="text-burnt-umber underline underline-offset-4 hover:scale-105 transition-transform"
                        >
                            {t('registerNow')}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};
