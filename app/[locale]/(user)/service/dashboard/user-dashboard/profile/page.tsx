'use client';
import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormik } from 'formik';
import { useQuery } from '@tanstack/react-query';
import { UserResponse } from '@/types/user-types';
import { usersService } from '@/services/usersService';
import { swConfirm } from '@/utils/swal';
import { useUsers } from '@/hooks/useUsers';
import { UserFormValues } from '@/types/user-types';
import { signOut } from 'next-auth/react';
import { toast } from 'sonner';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLoading } from '@/contexts/LoadingContext';

export default function Profile() {
    const t = useTranslations();
    const { data: session, status } = useRequireAuth();
    const { updateUser, isUpdateUserSuccess, deleteUser, isDeleteUserLoading } =
        useUsers();
    const [isEmailChanged, setIsEmailChanged] = useState(false);
    const { setGlobalLoading, hideGlobalLoading } = useLoading();

    const userId = (session?.customerId as number) || 0;

    useEffect(() => {
        if (isEmailChanged && isUpdateUserSuccess) {
            toast.success(t('emailChanged'));
            signOut({ redirect: true, callbackUrl: '/email-changed' });
            setIsEmailChanged(false);
            return;
        } else if (isUpdateUserSuccess) {
            toast.success(t('profileUpdated'));
        }
    }, [isEmailChanged, isUpdateUserSuccess, t]);

    const { data: userData, isLoading: isUserDataLoading } = useQuery<
        UserResponse,
        Error
    >({
        queryKey: ['userProfile'],
        queryFn: () => usersService.getUser(),
        enabled: true
    });

    useEffect(() => {
        const isLoading = status === 'loading' || isUserDataLoading;

        if (isLoading) {
            setGlobalLoading(true, 'profile-page');
        } else {
            hideGlobalLoading('profile-page');
        }
    }, [isUserDataLoading, setGlobalLoading, status, hideGlobalLoading]);

    const formik = useFormik<UserFormValues>({
        enableReinitialize: true,
        initialValues: {
            firstName: userData?.firstName || '',
            lastName: userData?.lastName || '',
            email: userData?.email || '',
            phone: userData?.phone || ''
        },
        onSubmit: async (values) => {
            if (userData?.id) {
                if (values.email !== userData.email) {
                    const result = await swConfirm(t('emailChangeWarning'));
                    if (!result.isConfirmed) {
                        return;
                    }
                    setIsEmailChanged(true);
                }
                updateUser({
                    id: Number(userData.id),
                    userData: values
                });
            }
        }
    });

    const handleDeleteAccount = async () => {
        const confirmed = await swConfirm(t('deleteAccountMessage'));
        if (!confirmed.isConfirmed) return;
        deleteUser(Number(userId));
    };

    if (status === 'loading' || isUserDataLoading) {
        return null;
    }

    if (isDeleteUserLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-64">
                <p className="text-center mt-10">
                    Your account is being deleted...
                </p>
            </div>
        );
    }

    return (
        <main className="flex flex-col 800:px-10">
            <div>
                <form
                    className="flex flex-col gap-4 "
                    onSubmit={formik.handleSubmit}
                >
                    <div className="flex flex-col 800:flex-row gap-2 800:gap-4 border-b-2 py-2 800:py-5 border-gray-300">
                        <label
                            className="text-black  w-full 800:w-40"
                            htmlFor="firstName"
                        >
                            {t('registerPage.form.firstName')} *
                        </label>
                        <input
                            id="firstName"
                            name="firstName"
                            type="text"
                            className="text-black w-full focus:outline-none"
                            onChange={formik.handleChange}
                            value={formik.values.firstName}
                        />
                    </div>
                    <div className="flex flex-col 800:flex-row gap-2 800:gap-4 border-b-2 py-2 800:py-5 border-gray-300">
                        <label
                            className="text-black  w-full 800:w-40"
                            htmlFor="lastName"
                        >
                            {t('registerPage.form.lastName')} *
                        </label>
                        <input
                            id="lastName"
                            name="lastName"
                            type="text"
                            className="text-black w-full focus:outline-none"
                            onChange={formik.handleChange}
                            value={formik.values.lastName}
                        />
                    </div>
                    <div className="flex flex-col 800:flex-row gap-2 800:gap-4 border-b-2 py-2 800:py-5 border-gray-300">
                        <label
                            className="text-black  w-full 800:w-40"
                            htmlFor="email"
                        >
                            {t('registerPage.form.email')} *
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            className="text-black w-full focus:inline-none"
                            onChange={formik.handleChange}
                            value={formik.values.email}
                        />
                    </div>
                    <div className="flex flex-col 800:flex-row gap-2 800:gap-4 border-b-2 py-2 800:py-5 border-gray-300">
                        <label
                            className="text-black  w-full 800:w-40"
                            htmlFor="phone"
                        >
                            {t('registerPage.form.phone')} *
                        </label>
                        <input
                            id="phone"
                            name="phone"
                            type="text"
                            className="text-black w-full focus:outline-none"
                            onChange={formik.handleChange}
                            value={formik.values.phone}
                        />
                    </div>
                    <button
                        className="bg-light-brown text-md 800:text-xl text-white py-2 800:py-4 rounded-full w-full mt-4"
                        type="submit"
                    >
                        {t('saveChanges')}
                    </button>
                </form>
                <div className="flex justify-center mt-10 border-b-2 800:mx-20 border-gray-300">
                    <button
                        onClick={handleDeleteAccount}
                        className="text-sm text-gray-500"
                    >
                        {t('deleteAccount')}
                    </button>
                </div>
            </div>
        </main>
    );
}
