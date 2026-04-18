'use client';

import React, { useMemo } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useTranslations } from 'next-intl';
import { CreateAddressDto, AddressResponseDto } from '@/types/address-types';
import { IoClose } from 'react-icons/io5';
import * as Yup from 'yup';
import { createAddressSchema } from '@/utils/validations/address-schemas';

interface EditAddressProps {
    address: AddressResponseDto;
    onSave: (addressId: number, addressData: CreateAddressDto) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export default function EditAddress({
    address,
    onSave,
    onCancel,
    isLoading = false
}: EditAddressProps) {
    const pageT = useTranslations('AddressPage');
    const formT = useTranslations('addressForm');

    const validationSchema = useMemo(
        () =>
            createAddressSchema(formT),
        [formT]
    );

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

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-110 p-4">
            <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-lg sm:max-w-2xl h-[92vh] sm:h-auto sm:max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-5 sm:px-6 py-4 flex items-center justify-between rounded-t-3xl sm:rounded-t-2xl">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                        {formT('editAddress')}
                    </h2>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Close"
                    >
                        <IoClose size={28} />
                    </button>
                </div>

                {/* Form */}
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={(values, { setSubmitting }) => {
                        onSave(address.id, values);
                        setSubmitting(false);
                    }}
                    enableReinitialize
                >
                    {({ isSubmitting }) => (
                        <Form className="px-5 sm:px-6 py-6 space-y-5">
                            {/* Address Name */}
                            <div>
                                <label
                                    htmlFor="addressName"
                                    className="block text-sm font-normal text-gray-600 mb-2"
                                >
                                    {formT('addressName')}
                                </label>
                                <Field
                                    type="text"
                                    id="addressName"
                                    name="addressName"
                                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300"
                                    placeholder="Adressname"
                                    disabled={isLoading || isSubmitting}
                                />
                                <ErrorMessage
                                    name="addressName"
                                    component="p"
                                    className="text-red-500 text-xs mt-1"
                                />
                            </div>

                            {/* Street Name and Building Number */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="streetName"
                                        className="block text-sm font-normal text-gray-600 mb-2"
                                    >
                                        {formT('streetName')}
                                    </label>
                                    <Field
                                        type="text"
                                        id="streetName"
                                        name="streetName"
                                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300"
                                        placeholder="Straßenname"
                                        disabled={isLoading || isSubmitting}
                                    />
                                    <ErrorMessage
                                        name="streetName"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="buildingNumber"
                                        className="block text-sm font-normal text-gray-600 mb-2"
                                    >
                                        {formT('buildingNumber')}
                                    </label>
                                    <Field
                                        type="text"
                                        id="buildingNumber"
                                        name="buildingNumber"
                                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300"
                                        placeholder="Nr."
                                        disabled={isLoading || isSubmitting}
                                    />
                                    <ErrorMessage
                                        name="buildingNumber"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>
                            </div>

                            {/* Apartment Number (Optional) */}
                            <div>
                                <label
                                    htmlFor="apartmentNumber"
                                    className="block text-sm font-normal text-gray-600 mb-2"
                                >
                                    <span>{pageT('note')}</span>{' '}
                                    <span className="text-xs text-gray-400">
                                        {pageT('optional')}
                                    </span>
                                </label>
                                <Field
                                    type="text"
                                    id="apartmentNumber"
                                    name="apartmentNumber"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                                    placeholder="Wohnungsnummer"
                                    disabled={isLoading || isSubmitting}
                                />
                                <ErrorMessage
                                    name="apartmentNumber"
                                    component="p"
                                    className="text-red-500 text-xs mt-1"
                                />
                            </div>

                            {/* Postal Code and City */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label
                                        htmlFor="postalCode"
                                        className="block text-sm font-normal text-gray-600 mb-2"
                                    >
                                        {formT('postalCode')}
                                    </label>
                                    <Field
                                        type="text"
                                        id="postalCode"
                                        name="postalCode"
                                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300"
                                        placeholder="PLZ"
                                        disabled={isLoading || isSubmitting}
                                    />
                                    <ErrorMessage
                                        name="postalCode"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="localityName"
                                        className="block text-sm font-normal text-gray-600 mb-2"
                                    >
                                        {formT('localityName')}
                                    </label>
                                    <Field
                                        type="text"
                                        id="localityName"
                                        name="localityName"
                                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300"
                                        placeholder="Stadt"
                                        disabled={isLoading || isSubmitting}
                                    />
                                    <ErrorMessage
                                        name="localityName"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>
                            </div>

                            {/* Default Checkbox */}
                            <div className="flex items-start gap-3 pt-1">
                                <Field
                                    type="checkbox"
                                    id="isDefault"
                                    name="isDefault"
                                    className="mt-1 w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                                    disabled={isLoading || isSubmitting}
                                />
                                <label
                                    htmlFor="isDefault"
                                    className="text-sm text-gray-700 cursor-pointer select-none"
                                >
                                    {formT('setAsDefault')}
                                </label>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 mt-6">
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    disabled={isLoading || isSubmitting}
                                    className="w-full sm:flex-1 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                                >
                                    {formT('cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading || isSubmitting}
                                    className="w-full sm:flex-1 px-6 py-3 bg-[#7d4f3c] text-white rounded-lg hover:bg-[#6b4232] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                                >
                                    {isLoading || isSubmitting
                                        ? formT('saving')
                                        : formT('editAddress')}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}
