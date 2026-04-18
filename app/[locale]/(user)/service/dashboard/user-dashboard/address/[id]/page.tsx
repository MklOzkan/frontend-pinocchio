'use client';

import React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CreateAddressDto, AddressResponseDto } from '@/types/address-types';
import { RiArrowGoBackFill } from 'react-icons/ri';
import { useAddresses } from '@/hooks/useAddresses';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import Swal from 'sweetalert2';
import { useParams } from 'next/navigation';
import { addressService } from '@/services/addressService';
import { useQuery } from '@tanstack/react-query';
import { useScreenSize } from '@/hooks/useScreenSize';
import AddressFormWithAutocomplete from '@/component/forms/AddressFormWithAutocomplete';

export default function EditAddress() {
    const { data: session } = useRequireAuth();
    const router = useRouter();
    const locale = useLocale();
    const pageT = useTranslations('AddressPage');
    const formT = useTranslations('addressForm');
    const params = useParams();
    const { isMobile } = useScreenSize({ mobile: 768 });

    const addressId = Number(params.id);

    const {
        data: address,
        isLoading: isAddressLoading
    } = useQuery<AddressResponseDto | undefined>({
        queryKey: ['address', addressId],
        queryFn: () => addressService.fetchAddressById({ addressId }),
        enabled: !!addressId && addressId > 0,
        staleTime: 1000 * 60 * 5 // 5 minutes
    });

    const { editAddress, isEditLoading } = useAddresses(
        session?.customerId || undefined
    );

    if (isAddressLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500">{pageT('loadingAddress')}</p>
            </div>
        );
    }

    if (!address) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-red-500">{pageT('addressNotFound')}</p>
            </div>
        );
    }

    const initialValues: CreateAddressDto = {
        isDefault: address.isDefault,
        addressName: address.addressName,
        streetName: address.streetName,
        countryCode: address.countryCode,
        countryName: address.countryName,
        buildingNumber: address.buildingNumber,
        apartmentNumber: address.apartmentNumber,
        cantonId: address.cantonId,
        cantonName: address.cantonName,
        localityId: address.localityId,
        localityName: address.localityName,
        postalCode: address.postalCode,
        userId: address.userId
    };

    const handleCancel = () => {
        router.back();
    };

    const handleSaveEdit = async (addressData: CreateAddressDto) => {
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
            editAddress(
                { addressId, addressData, locale },
                {
                    onSuccess: () => {
                        Swal.fire({
                            title: pageT('addressUpdated'),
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
                            title: pageT('errorUpdating'),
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
            <div className="sticky top-0 bg-white border-b border-gray-200 px-3 md:px-6 py-2 md:py-4 flex items-center justify-between rounded-t-3xl sm:rounded-t-2xl">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    {formT('editAddress')}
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
                    handleSaveEdit(values);
                    setSubmitting(false);
                }}
                onCancel={handleCancel}
                isSubmitting={isEditLoading}
                submitButtonText={formT('editAddress')}
                cancelButtonText={formT('cancel')}
                variant="page"
                showOptionalLabel={true}
            />
        </div>
    );
}
