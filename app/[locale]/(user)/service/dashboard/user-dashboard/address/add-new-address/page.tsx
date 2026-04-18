'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { CreateAddressDto } from '@/types/address-types';
import { useAddresses } from '@/hooks/useAddresses';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import Swal from 'sweetalert2';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { RiArrowGoBackFill } from 'react-icons/ri';
import { useScreenSize } from '@/hooks/useScreenSize';
import AddressFormWithAutocomplete from '@/component/forms/AddressFormWithAutocomplete';

export default function AddNewAddress() {
    const { data: session } = useRequireAuth();
    const pageT = useTranslations('AddressPage');
    const formT = useTranslations('addressForm');
    const locale = useLocale();
    const router = useRouter();
    const { isMobile } = useScreenSize({ mobile: 768 });

    const userId = session?.customerId || 0;

    const { createAddress, isCreateLoading } = useAddresses(
        session?.customerId || undefined
    );

    const initialValues: CreateAddressDto = {
        isDefault: false,
        addressName: '',
        streetName: '',
        countryCode: 'CH',
        countryName: 'Schweiz',
        buildingNumber: '',
        apartmentNumber: '',
        cantonId: '',
        cantonName: '',
        localityId: '',
        localityName: '',
        postalCode: '',
        userId
    };

    const handleCancel = () => {
        router.back();
    };

    const handleSaveNew = async (addressData: CreateAddressDto) => {
        // Show confirmation dialog with address details
        const result = await Swal.fire({
            title: pageT('confirmSave'),
            html: `
                <div class="text-left space-y-2">
                    <p class="text-sm text-gray-600">${pageT('confirmSaveMessage')}</p>
                    <div class="mt-4 bg-gray-50 p-4 rounded-lg">
                        <p class="font-semibold">${addressData.addressName}</p>
                        <p>${addressData.streetName}, ${addressData.buildingNumber}${
                addressData.apartmentNumber
                    ? ' / ' + addressData.apartmentNumber
                    : ''
            }</p>
                        <p>${addressData.postalCode} ${addressData.localityName}</p>
                        <p class="text-sm text-gray-500">${addressData.countryName}</p>
                        ${
                            addressData.isDefault
                                ? `<p class="text-blue-600 text-sm font-semibold mt-2">${pageT(
                                      'defaultAddress'
                                  )}</p>`
                                : ''
                        }
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: pageT('confirmButton'),
            cancelButtonText: pageT('cancelButton'),
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            customClass: {
                popup: 'rounded-lg',
                confirmButton: 'rounded-lg px-6 py-2',
                cancelButton: 'rounded-lg px-6 py-2'
            }
        });

        if (result.isConfirmed) {
            createAddress(
                { addressData, locale },
                {
                    onSuccess: () => {
                        Swal.fire({
                            title: pageT('addressCreated'),
                            icon: 'success',
                            timer: 2000,
                            showConfirmButton: false
                        });
                        router.push(
                            `/${locale}/service/dashboard/user-dashboard/address`
                        );
                    },
                    onError: () => {
                        Swal.fire({
                            title: pageT('errorCreating'),
                            icon: 'error',
                            confirmButtonText: 'OK',
                            confirmButtonColor: '#ef4444'
                        });
                    }
                }
            );
        }
    };

    return (
        <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-lg sm:max-w-2xl h-[80vh] sm:h-auto sm:max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white px-3 md:px-6 py-2 md:py-4 flex items-center justify-between rounded-t-3xl sm:rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {formT('addAddress')}
                </h2>
                <button
                    type="button"
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close"
                >
                    <RiArrowGoBackFill size={isMobile ? 18 : 28} />
                </button>
            </div>

            {/* Form */}
            <AddressFormWithAutocomplete
                initialValues={initialValues}
                onSubmit={(values, { setSubmitting }) => {
                    handleSaveNew(values);
                    setSubmitting(false);
                }}
                onCancel={handleCancel}
                isSubmitting={isCreateLoading}
                submitButtonText={formT('addAddress')}
                cancelButtonText={formT('cancel')}
                variant="page"
                showOptionalLabel={true}
            />
        </div>
    );
}
