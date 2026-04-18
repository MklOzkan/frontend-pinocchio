import { AddressResponseDto, CreateAddressDto } from '@/types/address-types';
import React from 'react';
import AddNewAddress from './AddNewAddress';
import EditAddress from './EditAddress';
import { useAddresses } from '@/hooks/useAddresses';
import { useLocale } from 'next-intl';
import { useTranslations } from 'next-intl';
import { FaTrashAlt } from 'react-icons/fa';
import { RiEditFill } from 'react-icons/ri';
import Swal from 'sweetalert2';
import { useAppAuth } from '@/hooks/useAppAuth';

interface EditOrSetAddressProps {
    isEditAddressOpen: boolean;
    toggleEditAddress: (e: React.MouseEvent) => void;
    addresses: AddressResponseDto[];
    onSelectAddress?: (address: AddressResponseDto) => void;
    selectedAddress?: AddressResponseDto | null;
}

export default function EditOrSetAddress({
    isEditAddressOpen,
    toggleEditAddress,
    addresses,
    onSelectAddress,
    selectedAddress
}: EditOrSetAddressProps) {
    const { customerId, status } = useAppAuth();
    const userId = Number(customerId ?? 0);
    const t = useTranslations('EditOrSetAddress');
    const locale = useLocale();
    const {
        createAddress,
        refetchAddresses,
        isCreateLoading,
        editAddress,
        isEditLoading,
        isCreateError,
        errorCreate,
        isEditError,
        errorEdit,
        deleteAddress
    } = useAddresses(userId > 0 ? userId : undefined);

    const [isCreateAddressOpen, setIsCreateAddressOpen] = React.useState(false);
    const [editingAddressId, setEditingAddressId] = React.useState<
        number | null
    >(null);

    const handleCreateNewAddress = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsCreateAddressOpen(true);
        setEditingAddressId(null);
    };

    const handleEditAddress = (e: React.MouseEvent, addressId: number) => {
        e.stopPropagation();
        setEditingAddressId(addressId);
        setIsCreateAddressOpen(true);
    };

    const handleDeleteAddress = async (
        e: React.MouseEvent,
        addressId: number
    ) => {
        e.stopPropagation();

        const result = await Swal.fire({
            title: t('confirmDelete'),
            text: t('confirmDeleteMessage'),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: t('delete'),
            cancelButtonText: t('cancel'),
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
                { addressId, locale, userId },
                {
                    onSuccess: () => {
                        Swal.fire({
                            title: t('addressDeleted'),
                            icon: 'success',
                            timer: 2000,
                            showConfirmButton: false
                        });
                        refetchAddresses();
                    },
                    onError: (error: any) => {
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

    const handleSetAsDelivery = (
        e: React.MouseEvent,
        address: AddressResponseDto
    ) => {
        e.stopPropagation();
        if (onSelectAddress) {
            onSelectAddress(address);
        }
    };

    const handleBack = (e: React.MouseEvent) => {
        toggleEditAddress(e);
        setIsCreateAddressOpen(false);
        setEditingAddressId(null);
    };

    const handleCloseAddressForm = () => {
        setIsCreateAddressOpen(false);
        setEditingAddressId(null);
    };

    const handleSubmitAddress = async (values: CreateAddressDto) => {
        if (status === 'loading') return;
        if (!userId) return;

        const addressData: CreateAddressDto = {
            ...values,
            userId
        };

        if (editingAddressId) {
            // Edit mode
            editAddress(
                { addressId: editingAddressId, addressData, locale },
                {
                    onSuccess: () => {
                        refetchAddresses();
                        setIsCreateAddressOpen(false);
                        setEditingAddressId(null);
                    },
                    onError: (error: any) => {
                        console.error('Error editing address:', error);
                    }
                }
            );
        } else {
            // Create mode
            createAddress(
                { addressData, locale },
                {
                    onSuccess: () => {
                        refetchAddresses();
                        setIsCreateAddressOpen(false);
                    },
                    onError: (error: any) => {
                        console.error('Error creating address:', error);
                    }
                }
            );
        }
    };

    return (
        <>
            {isEditAddressOpen && !isCreateAddressOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-[70] transition-opacity duration-300"
                    onClick={handleBack}
                />
            )}
            <aside
                className={`fixed inset-0 transform ${
                    isEditAddressOpen && !isCreateAddressOpen
                        ? 'translate-y-0'
                        : 'translate-y-full'
                } transition-transform duration-500 ease-in-out z-[70] shadow-lg`}
            >
                <div className="flex items-center justify-center z-[70] mx-auto max-w-4xl sm:h-full sm:p-6">
                    <div className="bg-white sm:rounded-lg shadow-2xl w-full max-w-2xl min-h-[100dvh] sm:min-h-[70vh] sm:max-h-[90vh] flex flex-col justify-center">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 sm:p-6 border-b">
                            <h2 className="text-xl sm:text-2xl font-semibold text-black">
                                {t('manageAddresses')}
                            </h2>
                            <button
                                onClick={handleBack}
                                className="text-gray-600 hover:text-gray-800 text-2xl font-bold w-8 h-8 flex items-center justify-center border-b-5 rounded-full shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                            >
                                ×
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                            {addresses.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <h3 className="text-lg font-semibold mb-2">
                                        {t('noAddresses')}
                                    </h3>
                                    <p className="text-gray-600 mb-6 text-center">
                                        {t('pleaseAddNewAddress')}
                                    </p>
                                    <button
                                        onClick={handleCreateNewAddress}
                                        className="bg-white hover:bg-light-brown text-burnt-umber border-2 border-burnt-umber px-6 py-2 rounded-lg transition-colors max-w-md mx-auto block"
                                    >
                                        + {t('addNewAddress')}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {addresses.map((address) => {
                                        const isSelected =
                                            selectedAddress?.id === address.id;
                                        const isDefaultAndNotSelected =
                                            address.isDefault &&
                                            !selectedAddress;

                                        return (
                                            <div
                                                key={address.id}
                                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                                            >
                                                <div className="flex items-center gap-4">
                                                    {/* Selection Circle + Address Info - Left Side */}
                                                    <div className="flex items-center gap-3 flex-1">
                                                        {/* Selection Circle */}
                                                        <div className="flex-shrink-0 mt-1">
                                                            <button
                                                                type="button"
                                                                onClick={(e) =>
                                                                    handleSetAsDelivery(
                                                                        e,
                                                                        address
                                                                    )
                                                                }
                                                                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
                                                                    isSelected ||
                                                                    isDefaultAndNotSelected
                                                                        ? 'border-blue-500 bg-blue-500'
                                                                        : 'border-gray-300 bg-white'
                                                                }`}
                                                            >
                                                                {(isSelected ||
                                                                    isDefaultAndNotSelected) && (
                                                                    <span className="w-3 h-3 bg-white rounded-full"></span>
                                                                )}
                                                            </button>
                                                        </div>

                                                        {/* Address Info */}
                                                        <div className="flex-1">
                                                            <p className="font-medium text-gray-900">
                                                                {
                                                                    address.streetName
                                                                }{' '}
                                                                {address?.buildingNumber ||
                                                                    ''}
                                                            </p>
                                                            <p className="text-gray-600 text-sm mt-1">
                                                                {
                                                                    address.postalCode
                                                                }
                                                                ,{' '}
                                                                {
                                                                    address.localityName
                                                                }
                                                            </p>
                                                            {address.isDefault && (
                                                                <span className="inline-block mt-2 px-2 py-1 bg-white text-burnt-umber border-1 border-burnt-umber text-xs font-medium rounded">
                                                                    Default
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Buttons - Right Side */}
                                                    <div className="flex gap-2 lg:gap-3">
                                                        <button
                                                            onClick={(
                                                                e: React.MouseEvent<HTMLButtonElement>
                                                            ) =>
                                                                handleEditAddress(
                                                                    e,
                                                                    address.id
                                                                )
                                                            }
                                                            className="bg-white hover:bg-light-brown hover:text-white text-light-brown hover:border-light-brown border-2 border-light-brown p-3 rounded-lg text-sm whitespace-nowrap transition-colors font-bold"
                                                            title={t('edit')}
                                                        >
                                                            <RiEditFill
                                                                size={20}
                                                            />
                                                        </button>
                                                        <button
                                                            onClick={(e) =>
                                                                handleDeleteAddress(
                                                                    e,
                                                                    address.id
                                                                )
                                                            }
                                                            className=" hover:bg-light-brown-hover hover:text-white border-2 border-burnt-umber text-burnt-umber p-3 rounded-lg text-sm whitespace-nowrap transition-colors"
                                                            title={t('delete')}
                                                        >
                                                            <FaTrashAlt />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer - Add New Address Button */}
                        {addresses.length > 0 && (
                            <div className="border-t p-4 sm:p-6">
                                <button
                                    onClick={handleCreateNewAddress}
                                    className="w-full bg-light-brown hover:bg-light-brown-hover text-white px-6 py-3 rounded-lg transition-colors font-medium cursor-pointer max-w-md mx-auto block"
                                >
                                    + {t('addNewAddress')}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Create/Edit Modal */}
            {isCreateAddressOpen && !editingAddressId && (
                <AddNewAddress
                    onSubmit={handleSubmitAddress}
                    onCancel={handleCloseAddressForm}
                    hasError={isCreateError ? true : false}
                    createError={isCreateError ? errorCreate : null}
                    isSubmitting={isCreateLoading}
                />
            )}

            {isCreateAddressOpen && editingAddressId && (
                <EditAddress
                    onSubmit={handleSubmitAddress}
                    onCancel={handleCloseAddressForm}
                    hasError={isEditError ? true : false}
                    editError={isEditError ? errorEdit : null}
                    isSubmitting={isEditLoading}
                    editingAddressId={editingAddressId}
                    editingAddress={
                        editingAddressId
                            ? addresses.find((a) => a.id === editingAddressId)
                            : null
                    }
                />
            )}
        </>
    );
}
