'use client';

import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import { useTranslations } from 'next-intl';
import { createAddressSchema } from '@/utils/validations/address-schemas';
import { CreateAddressDto } from '@/types/address-types';
import AutocompleteInput from '@/component/ui/AutocompleteInput';
import {
    useLocationAutocomplete,
    useStreetsByLocation,
    useBuildingNumbers
} from '@/hooks/useAddressAutocomplete';

interface AddressFormProps {
    initialValues: CreateAddressDto;
    onSubmit: (
        values: CreateAddressDto,
        formikHelpers: FormikHelpers<CreateAddressDto>
    ) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
    submitButtonText?: string;
    cancelButtonText?: string;
    // Style variants
    variant?: 'page' | 'modal';
    showOptionalLabel?: boolean;
}

interface AddressLocationSelection {
    postalCode: string;
    cityName: string;
    cantonName: string;
    cantonCode: string;
}

interface AddressStreetSelection extends AddressLocationSelection {
    streetName: string;
}

function createLocationSelection(data: {
    postalCode?: string;
    cityName?: string;
    localityName?: string;
    cantonName?: string;
    cantonCode?: string;
    cantonId?: string;
}): AddressLocationSelection | null {
    const postalCode = (data.postalCode || '').trim();
    const cityName = (data.cityName || data.localityName || '').trim();

    if (!postalCode || !cityName) {
        return null;
    }

    const cantonCode = (data.cantonCode || data.cantonId || '').trim();
    const cantonName = (data.cantonName || cantonCode).trim();

    return {
        postalCode,
        cityName,
        cantonName,
        cantonCode
    };
}

function createStreetSelection(data: {
    streetName?: string;
    postalCode?: string;
    cityName?: string;
    localityName?: string;
    cantonName?: string;
    cantonCode?: string;
    cantonId?: string;
}): AddressStreetSelection | null {
    const location = createLocationSelection(data);

    if (!location || !data.streetName) {
        return null;
    }

    return {
        ...location,
        streetName: data.streetName.trim()
    };
}

function formatLocationLabel(location: {
    postalCode: string;
    cityName: string;
    cantonCode?: string;
}) {
    return location.cantonCode
        ? `${location.postalCode} ${location.cityName} (${location.cantonCode})`
        : `${location.postalCode} ${location.cityName}`;
}

export default function AddressFormWithAutocomplete({
    initialValues,
    onSubmit,
    onCancel,
    isSubmitting = false,
    submitButtonText,
    cancelButtonText,
    variant = 'modal',
    showOptionalLabel = true
}: AddressFormProps) {
    const t = useTranslations('addressForm');
    const pageT = useTranslations('AddressPage');
    const validationSchema = createAddressSchema(t);

    const [postalCodeInput, setPostalCodeInput] = useState(
        initialValues.postalCode || ''
    );
    const [cityInput, setCityInput] = useState(
        initialValues.localityName || ''
    );
    const [selectedLocation, setSelectedLocation] =
        useState<AddressLocationSelection | null>(
            createLocationSelection({
                postalCode: initialValues.postalCode,
                localityName: initialValues.localityName,
                cantonName: initialValues.cantonName,
                cantonId: initialValues.cantonId
            })
        );
    const [streetQuery, setStreetQuery] = useState(
        initialValues.streetName || ''
    );
    const [selectedStreet, setSelectedStreet] =
        useState<AddressStreetSelection | null>(
            createStreetSelection({
                streetName: initialValues.streetName,
                postalCode: initialValues.postalCode,
                localityName: initialValues.localityName,
                cantonName: initialValues.cantonName,
                cantonId: initialValues.cantonId
            })
        );
    const [buildingQuery, setBuildingQuery] = useState(
        initialValues.buildingNumber || ''
    );

    useEffect(() => {
        setPostalCodeInput(initialValues.postalCode || '');
        setCityInput(initialValues.localityName || '');
        setSelectedLocation(
            createLocationSelection({
                postalCode: initialValues.postalCode,
                localityName: initialValues.localityName,
                cantonName: initialValues.cantonName,
                cantonId: initialValues.cantonId
            })
        );
        setStreetQuery(initialValues.streetName || '');
        setSelectedStreet(
            createStreetSelection({
                streetName: initialValues.streetName,
                postalCode: initialValues.postalCode,
                localityName: initialValues.localityName,
                cantonName: initialValues.cantonName,
                cantonId: initialValues.cantonId
            })
        );
        setBuildingQuery(initialValues.buildingNumber || '');
    }, [
        initialValues.streetName,
        initialValues.postalCode,
        initialValues.localityName,
        initialValues.cantonName,
        initialValues.cantonId,
        initialValues.buildingNumber
    ]);

    const { data: locationOptions = [], isLoading: isLoadingLocations } =
        useLocationAutocomplete(postalCodeInput, cityInput);

    const { data: streetOptions = [], isLoading: isLoadingStreets } =
        useStreetsByLocation({
            postalCode: selectedLocation?.postalCode || '',
            cityName: selectedLocation?.cityName || '',
            cantonCode: selectedLocation?.cantonCode || ''
        });

    const { data: buildingOptions, isLoading: isLoadingBuildings } =
        useBuildingNumbers({
            streetName: selectedStreet?.streetName || '',
            postalCode: selectedStreet?.postalCode || '',
            cityName: selectedStreet?.cityName || ''
        });

    const inputClassName =
        variant === 'page'
            ? 'w-full px-2 py-1 md:px-4 border rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 border-gray-300'
            : 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900';

    const labelClassName =
        variant === 'page'
            ? 'block text-sm font-normal text-gray-600 mb-2'
            : 'block text-sm font-medium text-gray-700 mb-1';

    const hasAddressSelection = Boolean(
        postalCodeInput ||
        cityInput ||
        streetQuery ||
        buildingQuery ||
        selectedLocation ||
        selectedStreet
    );

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={onSubmit}
            enableReinitialize
        >
            {({ isSubmitting: formSubmitting, setFieldValue, values }) => (
                <Form
                    className={
                        variant === 'page'
                            ? 'px-2 sm:px-6 py-4 md:py-6 space-y-3 md:space-y-5'
                            : 'space-y-4'
                    }
                >
                    {(() => {
                        const clearStreetAndBuilding = (
                            nextStreetValue: string = ''
                        ) => {
                            setSelectedStreet(null);
                            setStreetQuery(nextStreetValue);
                            setBuildingQuery('');
                            setFieldValue('streetName', nextStreetValue);
                            setFieldValue('buildingNumber', '');
                        };

                        const clearLocationChain = (
                            nextPostalCode: string,
                            nextCity: string
                        ) => {
                            setPostalCodeInput(nextPostalCode);
                            setCityInput(nextCity);
                            setSelectedLocation(null);
                            setFieldValue('postalCode', '');
                            setFieldValue('localityName', '');
                            setFieldValue('cantonName', '');
                            setFieldValue('cantonId', '');
                            clearStreetAndBuilding('');
                        };

                        const handleLocationSelection = (data: {
                            postalCode?: string;
                            cityName?: string;
                            cantonName?: string;
                            cantonCode?: string;
                        }) => {
                            const nextLocation = createLocationSelection(data);

                            if (!nextLocation) {
                                return;
                            }

                            const sameLocation =
                                selectedLocation?.postalCode ===
                                    nextLocation.postalCode &&
                                selectedLocation?.cityName ===
                                    nextLocation.cityName &&
                                selectedLocation?.cantonCode ===
                                    nextLocation.cantonCode;

                            setPostalCodeInput(nextLocation.postalCode);
                            setCityInput(nextLocation.cityName);
                            setSelectedLocation(nextLocation);
                            setFieldValue(
                                'postalCode',
                                nextLocation.postalCode
                            );
                            setFieldValue(
                                'localityName',
                                nextLocation.cityName
                            );
                            setFieldValue(
                                'cantonName',
                                nextLocation.cantonName
                            );
                            setFieldValue('cantonId', nextLocation.cantonCode);

                            if (!sameLocation) {
                                clearStreetAndBuilding('');
                            }
                        };

                        const handleResetSelections = () => {
                            setPostalCodeInput('');
                            setCityInput('');
                            setSelectedLocation(null);
                            setFieldValue('postalCode', '');
                            setFieldValue('localityName', '');
                            setFieldValue('cantonName', '');
                            setFieldValue('cantonId', '');
                            clearStreetAndBuilding('');
                        };

                        return (
                            <>
                                {/* Address Name */}
                                <div>
                                    <label
                                        htmlFor="addressName"
                                        className={labelClassName}
                                    >
                                        {t('addressName')}
                                    </label>
                                    <Field
                                        type="text"
                                        id="addressName"
                                        name="addressName"
                                        className={inputClassName}
                                        placeholder={t('addressName')}
                                        disabled={
                                            isSubmitting || formSubmitting
                                        }
                                    />
                                    <ErrorMessage
                                        name="addressName"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>

                                {/* Location filters */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label
                                            htmlFor="postalCode"
                                            className={labelClassName}
                                        >
                                            {t('postalCode')}
                                        </label>
                                        <AutocompleteInput
                                            id="postalCode"
                                            name="postalCode"
                                            value={postalCodeInput}
                                            onChange={(value, data) => {
                                                const nextValue = value
                                                    .replace(/\D/g, '')
                                                    .slice(0, 10);

                                                if (data) {
                                                    handleLocationSelection(
                                                        data
                                                    );
                                                    return;
                                                }

                                                clearLocationChain(
                                                    nextValue,
                                                    cityInput
                                                );
                                            }}
                                            placeholder="z.B. 8001"
                                            className={inputClassName}
                                            disabled={
                                                isSubmitting || formSubmitting
                                            }
                                            options={locationOptions.map(
                                                (item) => ({
                                                    value: item.postalCode,
                                                    label: formatLocationLabel({
                                                        postalCode:
                                                            item.postalCode,
                                                        cityName: item.cityName,
                                                        cantonCode:
                                                            item.cantonCode
                                                    }),
                                                    data: item
                                                })
                                            )}
                                            isLoading={isLoadingLocations}
                                            minChars={2}
                                            noResultsText={
                                                t('noLocations') ||
                                                'No matching locations found'
                                            }
                                            loadingText={
                                                t('loading') || 'Loading...'
                                            }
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
                                            className={labelClassName}
                                        >
                                            {t('localityName')}
                                        </label>
                                        <AutocompleteInput
                                            id="localityName"
                                            name="localityName"
                                            value={cityInput}
                                            onChange={(value, data) => {
                                                if (data) {
                                                    handleLocationSelection(
                                                        data
                                                    );
                                                    return;
                                                }

                                                clearLocationChain(
                                                    postalCodeInput,
                                                    value
                                                );
                                            }}
                                            placeholder={t('localityName')}
                                            className={inputClassName}
                                            disabled={
                                                isSubmitting || formSubmitting
                                            }
                                            options={locationOptions.map(
                                                (item) => ({
                                                    value: item.cityName,
                                                    label: formatLocationLabel({
                                                        postalCode:
                                                            item.postalCode,
                                                        cityName: item.cityName,
                                                        cantonCode:
                                                            item.cantonCode
                                                    }),
                                                    data: item
                                                })
                                            )}
                                            isLoading={isLoadingLocations}
                                            minChars={2}
                                            noResultsText={
                                                t('noLocations') ||
                                                'No matching locations found'
                                            }
                                            loadingText={
                                                t('loading') || 'Loading...'
                                            }
                                        />
                                        <ErrorMessage
                                            name="localityName"
                                            component="p"
                                            className="text-red-500 text-xs mt-1"
                                        />
                                    </div>
                                </div>

                                {hasAddressSelection && (
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={handleResetSelections}
                                            disabled={
                                                isSubmitting || formSubmitting
                                            }
                                            className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {t('resetSelection') ||
                                                'Reset selection'}
                                        </button>
                                    </div>
                                )}

                                {/* Street Name with local filtering */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="streetName"
                                            className={labelClassName}
                                        >
                                            {t('streetName')}
                                        </label>
                                        <AutocompleteInput
                                            id="streetName"
                                            name="streetName"
                                            value={streetQuery}
                                            onChange={(value, data) => {
                                                setStreetQuery(value);
                                                setFieldValue(
                                                    'streetName',
                                                    value
                                                );

                                                if (data) {
                                                    const nextStreet =
                                                        createStreetSelection({
                                                            streetName:
                                                                data.streetName,
                                                            postalCode:
                                                                data.postalCode,
                                                            cityName:
                                                                data.cityName,
                                                            cantonName:
                                                                data.cantonName,
                                                            cantonCode:
                                                                data.cantonCode
                                                        });

                                                    if (!nextStreet) {
                                                        return;
                                                    }

                                                    const sameStreet =
                                                        selectedStreet?.streetName ===
                                                            nextStreet.streetName &&
                                                        selectedStreet?.postalCode ===
                                                            nextStreet.postalCode &&
                                                        selectedStreet?.cityName ===
                                                            nextStreet.cityName;

                                                    setSelectedLocation({
                                                        postalCode:
                                                            nextStreet.postalCode,
                                                        cityName:
                                                            nextStreet.cityName,
                                                        cantonName:
                                                            nextStreet.cantonName,
                                                        cantonCode:
                                                            nextStreet.cantonCode
                                                    });
                                                    setPostalCodeInput(
                                                        nextStreet.postalCode
                                                    );
                                                    setCityInput(
                                                        nextStreet.cityName
                                                    );
                                                    setStreetQuery(
                                                        nextStreet.streetName
                                                    );
                                                    setSelectedStreet(
                                                        nextStreet
                                                    );
                                                    setFieldValue(
                                                        'streetName',
                                                        nextStreet.streetName
                                                    );
                                                    setFieldValue(
                                                        'postalCode',
                                                        nextStreet.postalCode
                                                    );
                                                    setFieldValue(
                                                        'localityName',
                                                        nextStreet.cityName
                                                    );
                                                    setFieldValue(
                                                        'cantonName',
                                                        nextStreet.cantonName
                                                    );
                                                    setFieldValue(
                                                        'cantonId',
                                                        nextStreet.cantonCode
                                                    );

                                                    if (!sameStreet) {
                                                        setBuildingQuery('');
                                                        setFieldValue(
                                                            'buildingNumber',
                                                            ''
                                                        );
                                                    }

                                                    return;
                                                }

                                                if (
                                                    selectedStreet &&
                                                    value !==
                                                        selectedStreet.streetName
                                                ) {
                                                    setSelectedStreet(null);
                                                    setBuildingQuery('');
                                                    setFieldValue(
                                                        'buildingNumber',
                                                        ''
                                                    );
                                                }
                                            }}
                                            placeholder={t('streetName')}
                                            className={inputClassName}
                                            disabled={
                                                isSubmitting ||
                                                formSubmitting ||
                                                !selectedLocation
                                            }
                                            options={streetOptions.map(
                                                (item) => ({
                                                    value: item.streetName,
                                                    label: item.streetName,
                                                    data: item
                                                })
                                            )}
                                            isLoading={isLoadingStreets}
                                            minChars={0}
                                            noResultsText={
                                                t('noResults') ||
                                                'No results found'
                                            }
                                            showAll={true}
                                            filterOptions={true}
                                            loadingText={
                                                t('loading') || 'Loading...'
                                            }
                                        />
                                        <ErrorMessage
                                            name="streetName"
                                            component="p"
                                            className="text-red-500 text-xs mt-1"
                                        />
                                    </div>

                                    {/* Building Number with Autocomplete */}
                                    <div>
                                        <label
                                            htmlFor="buildingNumber"
                                            className={labelClassName}
                                        >
                                            {t('buildingNumber')}
                                        </label>
                                        <AutocompleteInput
                                            id="buildingNumber"
                                            name="buildingNumber"
                                            value={buildingQuery}
                                            onChange={(value) => {
                                                setBuildingQuery(value);
                                                setFieldValue(
                                                    'buildingNumber',
                                                    value
                                                );
                                            }}
                                            placeholder="Nr."
                                            className={inputClassName}
                                            disabled={
                                                isSubmitting ||
                                                formSubmitting ||
                                                !selectedStreet
                                            }
                                            options={
                                                buildingOptions?.map(
                                                    (item) => ({
                                                        value: item.buildingNumber,
                                                        label: item.buildingNumber
                                                    })
                                                ) || []
                                            }
                                            isLoading={isLoadingBuildings}
                                            minChars={0}
                                            noResultsText={
                                                t('noBuildingNumbers') ||
                                                'No building numbers'
                                            }
                                            showAll={true}
                                            filterOptions={true}
                                            loadingText={
                                                t('loading') || 'Loading...'
                                            }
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
                                        className={labelClassName}
                                    >
                                        <span>{pageT('note')}</span>{' '}
                                        {showOptionalLabel && (
                                            <span className="text-xs text-gray-400">
                                                {pageT('optional')}
                                            </span>
                                        )}
                                    </label>
                                    <Field
                                        type="text"
                                        id="apartmentNumber"
                                        name="apartmentNumber"
                                        className={inputClassName}
                                        placeholder={t('apartmentNumber')}
                                        disabled={
                                            isSubmitting || formSubmitting
                                        }
                                    />
                                    <ErrorMessage
                                        name="apartmentNumber"
                                        component="p"
                                        className="text-red-500 text-xs mt-1"
                                    />
                                </div>

                                {/* Hidden Address Fields */}
                                <Field
                                    type="hidden"
                                    name="postalCode"
                                    value={values.postalCode || ''}
                                />
                                <Field
                                    type="hidden"
                                    name="localityName"
                                    value={values.localityName || ''}
                                />
                                <Field
                                    type="hidden"
                                    name="cantonId"
                                    value={values.cantonId || ''}
                                />
                                <Field
                                    type="hidden"
                                    name="cantonName"
                                    value={values.cantonName || ''}
                                />

                                {/* Default Checkbox */}
                                <div className="flex items-start gap-3 pt-1">
                                    <Field
                                        type="checkbox"
                                        id="isDefault"
                                        name="isDefault"
                                        className={
                                            variant === 'page'
                                                ? 'mt-1 w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer'
                                                : 'h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
                                        }
                                        disabled={
                                            isSubmitting || formSubmitting
                                        }
                                    />
                                    <label
                                        htmlFor="isDefault"
                                        className={
                                            variant === 'page'
                                                ? 'text-sm text-gray-700 cursor-pointer select-none'
                                                : 'block text-sm text-gray-700'
                                        }
                                    >
                                        {t('setAsDefault')}
                                    </label>
                                </div>

                                {/* Action Buttons */}
                                <div
                                    className={
                                        variant === 'page'
                                            ? 'flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 mt-6'
                                            : 'flex flex-col sm:flex-row gap-3 pt-4'
                                    }
                                >
                                    <button
                                        type="button"
                                        onClick={onCancel}
                                        disabled={
                                            isSubmitting || formSubmitting
                                        }
                                        className={
                                            variant === 'page'
                                                ? 'w-full sm:flex-1 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium'
                                                : 'flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium'
                                        }
                                    >
                                        {cancelButtonText ||
                                            t('cancel') ||
                                            'Cancel'}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={
                                            isSubmitting || formSubmitting
                                        }
                                        className={
                                            variant === 'page'
                                                ? 'w-full sm:flex-1 px-6 py-3 bg-[#7d4f3c] text-white rounded-lg hover:bg-[#6b4232] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium'
                                                : 'flex-1 bg-light-brown hover:bg-light-brown-hover text-white px-4 py-2 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                                        }
                                    >
                                        {isSubmitting || formSubmitting
                                            ? t('saving') || 'Saving...'
                                            : submitButtonText ||
                                              t('addAddress') ||
                                              'Save'}
                                    </button>
                                </div>
                            </>
                        );
                    })()}
                </Form>
            )}
        </Formik>
    );
}
