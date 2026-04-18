'use client';

import React, { useEffect } from 'react';
import { useAddresses } from '@/hooks/useAddresses';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Swal from 'sweetalert2';
import ShowAddresses from '@/component/user-dashboard-components/address-components/ShowAddresses';
import { AddressResponseDto } from '@/types/address-types';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useLoading } from '@/contexts/LoadingContext';
import { useRouter } from 'next/navigation';

export default function Address() {
    const { data: session, status } = useRequireAuth();
    const router = useRouter();
    const { setGlobalLoading, hideGlobalLoading } = useLoading();
    const locale = useLocale();
    const t = useTranslations('AddressPage');

    const {
        addresses,
        isFetchAddressesLoading,
        isFetchAddressesError,
        deleteAddress,
        setDefaultAddress
    } = useAddresses(session?.customerId || undefined);

    // Global loading'i data loading state'ine bağla
    useEffect(() => {
        const isLoading = status === 'loading' || isFetchAddressesLoading;

        if (isLoading) {
            setGlobalLoading(true, 'address-page');
        } else {
            hideGlobalLoading('address-page');
        }
    }, [status, isFetchAddressesLoading, setGlobalLoading, hideGlobalLoading]);

    const handleAddNew = () => {
        router.push(`/${locale}/service/dashboard/user-dashboard/address/add-new-address`);
    };

    const handleEdit = (address: AddressResponseDto) => {
        router.push(`/${locale}/service/dashboard/user-dashboard/address/${address.id}`);
    };

    const handleDelete = async (addressId: number) => {
        const result = await Swal.fire({
            title: t('confirmDelete'),
            text: t('confirmDeleteMessage'),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: t('deleteButton'),
            cancelButtonText: t('cancelButton'),
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            customClass: {
                popup: 'rounded-lg',
                confirmButton: 'rounded-lg px-6 py-2',
                cancelButton: 'rounded-lg px-6 py-2'
            }
        });

        if (result.isConfirmed) {
            deleteAddress(
                { addressId, locale, userId: session?.customerId || 0 },
                {
                    onSuccess: () => {
                        Swal.fire({
                            title: t('addressDeleted'),
                            icon: 'success',
                            timer: 2000,
                            showConfirmButton: false
                        });
                    },
                    onError: () => {
                        Swal.fire({
                            title: t('errorDeleting'),
                            icon: 'error',
                            confirmButtonText: 'OK',
                            confirmButtonColor: '#ef4444'
                        });
                    }
                }
            );
        }
    };

    const handleSetDefault = async (addressId: number) => {
        const addressToUpdate = addresses?.find(
            (addr) => addr.id === addressId
        );
        if (!addressToUpdate) return;
        if (status === 'loading' || !session?.customerId) return;
        if (addressToUpdate.isDefault) {
            // Already default, no action needed
            return;
        }

        setDefaultAddress({
            addressId,
            locale,
            userId: session?.customerId || 0
        });
    };

    if (status === 'loading' || isFetchAddressesLoading) {
        return null;
    }

    if (isFetchAddressesError) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center p-6 bg-red-50 border border-red-200 rounded-xl max-w-md">
                    <p className="text-red-700 font-medium mb-1">
                        {t('errorLoadingAddresses') || 'Error loading addresses'}
                    </p>
                    <p className="text-red-600 text-sm">{t('tryAgainLater') || 'Please try again later.'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="">
            <ShowAddresses
                addresses={addresses || []}
                onAddNew={handleAddNew}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSetDefault={handleSetDefault}
            />
        </div>
    );
}
