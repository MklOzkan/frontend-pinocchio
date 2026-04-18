'use client';
import { useFormik } from 'formik';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import type { FormValues } from '@/types/register-types';
import { createRegisterSchema } from '@/utils/validations/register-schema';
import { useTranslations } from 'next-intl';
import { getPasswordStrength } from '@/utils/functions/check-password-strength';
import Image from 'next/image';
import registerImage from '@/public/assets/images/register_image.jpg';

export default function RegisterForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const t = useTranslations('registerPage');
    const registerSchema = createRegisterSchema(t);
    const { register, registerLoading, registerError, registerIsError } =
        useAuth();

    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => {
                setSuccessMessage('');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    const formik = useFormik<FormValues>({
        initialValues: {
            gender: '',
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            password: '',
            confirmPassword: '',
            description: '',
            agreement: false
        },
        validationSchema: registerSchema,
        onSubmit: (values) => {
            register(values);
        }
    });

    const passwordStrength = getPasswordStrength(formik.values.password, t);

    return (
        <div className="flex justify-center items-center py-10 px-1">
            <div className="flex flex-col md:flex-row bg-white  shadow-md rounded-md w-full max-w-5xl">
                <div className="hidden md:block w-full md:w-[45%] aspect-[8/3] md:aspect-auto bg-gray-600 mr-0 md:mr-10 rounded-2xl overflow-hidden relative">
                    <Image
                        src={registerImage}
                        alt="Register Illustration"
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 0vw, 45vw"
                    />
                </div>

                <div className="w-full  md:w-[55%] p-4 text-sm">
                    <form onSubmit={formik.handleSubmit} className="space-y-2">
                        {registerError && (
                            <div className="text-red-600 text-sm font-medium p-2 bg-red-100 rounded-md">
                                {registerError}
                            </div>
                        )}

                        <h2 className="text-burnt-umber font-semibold text-xl sm:text-2xl">
                            {t('form.title')}
                        </h2>
                        <p className="text-xs sm:text-sm text-gray-500">
                            {t('form.subtitle')}
                        </p>

                        <div className="flex gap-3 text-gray-600 justify-start items-center">
                            {['Male', 'Female', 'Other'].map((genderKey) => (
                                <label
                                    key={genderKey}
                                    className="text-xs sm:text-sm"
                                >
                                    <input
                                        type="radio"
                                        name="gender"
                                        value={genderKey}
                                        checked={
                                            formik.values.gender === genderKey
                                        }
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className="mr-2 cursor-pointer hover:scale-125 transition-transform"
                                    />
                                    {t(`form.${genderKey}`)}
                                </label>
                            ))}
                        </div>
                        {formik.touched.gender && formik.errors.gender && (
                            <div className="text-red-500 text-xs">
                                {formik.errors.gender}
                            </div>
                        )}

                        {['firstName', 'lastName', 'phone', 'email'].map(
                            (name) => (
                                <div key={name}>
                                    <input
                                        name={name}
                                        value={
                                            formik.values[
                                                name as keyof FormValues
                                            ] as string
                                        }
                                        placeholder={`${t(`form.${name}`)} *`}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className="w-full border-b border-gray-400 py-2 outline-none text-xs sm:text-sm text-black"
                                    />
                                    {formik.touched[name as keyof FormValues] &&
                                        formik.errors[
                                            name as keyof FormValues
                                        ] && (
                                            <div className="text-red-500 text-xs">
                                                {
                                                    formik.errors[
                                                        name as keyof FormValues
                                                    ]
                                                }
                                            </div>
                                        )}
                                </div>
                            )
                        )}

                        {['password', 'confirmPassword'].map((name) => {
                            const show =
                                name === 'password'
                                    ? showPassword
                                    : showConfirmPassword;
                            const toggle =
                                name === 'password'
                                    ? () => setShowPassword(!showPassword)
                                    : () =>
                                          setShowConfirmPassword(
                                              !showConfirmPassword
                                          );
                            return (
                                <div key={name} className="relative">
                                    <input
                                        name={name}
                                        value={
                                            formik.values[
                                                name as keyof FormValues
                                            ] as string
                                        }
                                        type={show ? 'text' : 'password'}
                                        placeholder={
                                            name === 'password'
                                                ? `${t('form.password')} *`
                                                : `${t(
                                                      'form.confirmPassword'
                                                  )} *`
                                        }
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        className="w-full border-b border-gray-400 py-2 pr-10 outline-none text-xs md:text-md text-black"
                                    />
                                    <span
                                        className="absolute right-2 top-1.5 cursor-pointer"
                                        onClick={toggle}
                                    >
                                        {show ? (
                                            <FaEyeSlash size={14} />
                                        ) : (
                                            <FaEye size={14} />
                                        )}
                                    </span>

                                    {/* Password Strength for password field only */}
                                    {name === 'password' &&
                                        formik.values.password && (
                                            <div className="mt-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs text-gray-500">
                                                        {t(
                                                            'passwordStrength.label'
                                                        )}
                                                        :
                                                    </span>
                                                    <span className="text-xs capitalize font-medium">
                                                        {
                                                            passwordStrength.strength
                                                        }
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-1">
                                                    <div
                                                        className={`h-1 rounded-full transition-all duration-300 ${
                                                            passwordStrength.color
                                                        } ${
                                                            'width-' +
                                                            passwordStrength.width
                                                        }`}
                                                    ></div>
                                                </div>
                                            </div>
                                        )}

                                    {formik.touched[name as keyof FormValues] &&
                                        formik.errors[
                                            name as keyof FormValues
                                        ] && (
                                            <div className="text-red-500 text-xs sm:text-sm mt-1">
                                                {
                                                    formik.errors[
                                                        name as keyof FormValues
                                                    ]
                                                }
                                            </div>
                                        )}
                                </div>
                            );
                        })}

                        <label className="flex items-start text-xs sm:text-sm text-gray-600">
                            <input
                                type="checkbox"
                                name="agreement"
                                checked={formik.values.agreement}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                className="mr-2 mt-1 cursor-pointer hover:scale-105 transition-transform"
                            />
                            {t('form.agreement')}
                        </label>
                        {formik.touched.agreement &&
                            formik.errors.agreement && (
                                <div className="text-red-500 text-xs sm:text-sm">
                                    {formik.errors.agreement}
                                </div>
                            )}

                        <button
                            type="submit"
                            disabled={registerLoading}
                            className="w-full bg-gray-600 text-white p-2 rounded-2xl text-sm cursor-pointer mt-5"
                        >
                            {registerLoading
                                ? 'Loading...'
                                : t('form.registerButton')}
                        </button>

                        <p className="text-center text-xs sm:text-sm mt-1 text-black">
                            {t('form.alreadyHaveAccount')}{' '}
                            <Link
                                href="/login"
                                className="underline text-burnt-umber hover:text-md transition-transform"
                            >
                                {t('form.loginButton')}
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
