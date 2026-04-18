import React from 'react';
import { useTranslations } from 'next-intl';
import { CreateAddressDto } from '@/types/address-types';
import AddressFormWithAutocomplete from '@/component/forms/AddressFormWithAutocomplete';

interface EditAddressProps {
    onSubmit: (values: CreateAddressDto) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
    hasError?: boolean;
    editError?: Error | null;
    editingAddressId?: number | null;
    editingAddress?: CreateAddressDto | null;
}

export default function EditAddress({
    onSubmit,
    onCancel,
    isSubmitting = false,
    hasError = false,
    editError = null,
    editingAddressId,
    editingAddress
}: EditAddressProps) {
    const t = useTranslations('addressForm');
    const tEditOrSetAddress = useTranslations('EditOrSetAddress');

    const initialValues: CreateAddressDto = editingAddress || {
        streetName: '',
        buildingNumber: '',
        postalCode: '',
        localityName: '',
        countryName: 'Schweiz',
        isDefault: false,
        addressName: '',
        countryCode: 'CH',
        apartmentNumber: '',
        cantonId: '',
        cantonName: '',
        localityId: '',
        userId: 0
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
            <div
                className="absolute inset-0 bg-black/20"
                onClick={onCancel}
            />
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-2xl relative z-10 max-h-[90vh] min-h-[70vh] overflow-y-auto flex flex-col">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-700">
                        {tEditOrSetAddress('editAddressTitle')}
                    </h2>
                    <button
                        onClick={onCancel}
                        className="text-gray-600 hover:text-gray-800 text-2xl font-bold w-8 h-8 flex items-center justify-center border-b-5 rounded-full shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                    >
                        ×
                    </button>
                </div>
                {hasError && editError && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                        {editError.message}
                    </div>
                )}
                <div className="w-full">
                    <AddressFormWithAutocomplete
                        initialValues={initialValues}
                        onSubmit={(values, { setSubmitting }) => {
                            onSubmit(values);
                            setSubmitting(false);
                        }}
                        onCancel={onCancel}
                        isSubmitting={isSubmitting}
                        submitButtonText={t('updateAddress') || 'Update Address'}
                        cancelButtonText={t('cancel') || 'Cancel'}
                        variant="modal"
                        showOptionalLabel={false}
                    />
                </div>
            </div>
        </div>
    );
}
