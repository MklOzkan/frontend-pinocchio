import React from 'react';
import { useTranslations } from 'next-intl';
import { AddressResponseDto } from '@/types/address-types';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';
import { RiEditFill } from 'react-icons/ri';

interface ShowAddressesProps {
    addresses: AddressResponseDto[];
    onAddNew: () => void;
    onEdit: (address: AddressResponseDto) => void;
    onDelete: (addressId: number) => void;
    onSetDefault: (addressId: number) => void;
}

export default function ShowAddresses({
    addresses,
    onAddNew,
    onEdit,
    onDelete,
    onSetDefault
}: ShowAddressesProps) {
    const t = useTranslations('AddressPage');

    if (!addresses || addresses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-semibold text-gray-700 mb-2">
                        {t('noAddresses')}
                    </h2>
                    <p className="text-gray-500">
                        {t('noAddressesDescription')}
                    </p>
                </div>
                <button
                    onClick={onAddNew}
                    className="flex items-center gap-2 px-6 py-3 bg-golden-brown text-white rounded-lg hover:bg-opacity-90 transition-all duration-200 shadow-md hover:shadow-lg"
                >
                    <FaPlus size={18} />
                    {t('addNewAddress')}
                </button>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                    {t('title')}
                </h2>
                <button
                    onClick={onAddNew}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-golden-brown text-white rounded-lg hover:bg-opacity-90 transition-all duration-200 shadow-md hover:shadow-lg text-sm md:text-base"
                >
                    <FaPlus size={16} />
                    {t('addNewAddress')}
                </button>
            </div>

            {/* Addresses Grid */}
            <div className="space-y-4">
                {addresses.map((address) => (
                    <div
                        key={address.id}
                        className="bg-white border border-gray-200 rounded-lg p-5 transition-all duration-200 hover:shadow-md"
                    >
                        <div className="flex flex-col gap-4 justify-between md:flex-row md:items-center md:gap-6">
                            {/* Default Indicator */}
                            <div className="flex justify-center items-center gap-3">
                                <input
                                    type="radio"
                                    checked={address.isDefault}
                                    onChange={() => onSetDefault(address.id)}
                                    className="w-5 h-5 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    aria-label={`Set ${address.addressName} as default`}
                                />
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900">
                                        {address.streetName}{' '}
                                        {address.buildingNumber}
                                        {address.apartmentNumber &&
                                            `-${address.apartmentNumber}`}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {address.postalCode},{' '}
                                        {address.localityName}
                                    </p>
                                    {address.isDefault && (
                                        <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                            {t('defaultAddress')}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 lg:gap-3">
                                <button
                                    onClick={() => onEdit(address)}
                                    className="bg-white hover:bg-light-brown hover:text-white text-light-brown hover:border-light-brown border-2 border-light-brown p-3 rounded-lg text-sm whitespace-nowrap transition-colors font-bold"
                                    title={t('edit')}
                                >
                                    <RiEditFill size={20} />
                                </button>
                                <button
                                    onClick={() => onDelete(address.id)}
                                    className="hover:bg-light-brown-hover hover:text-white border-2 border-burnt-umber text-burnt-umber p-3 rounded-lg text-sm whitespace-nowrap transition-colors"
                                    title={t('delete')}
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
