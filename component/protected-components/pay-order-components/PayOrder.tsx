import Loading from '@/component/ui/loading';
import { AddressResponseDto } from '@/types/address-types';
import { CartStateResponse, PaymentMethodResponse } from '@/types/cart-types';
import { UserResponse } from '@/types/user-types';
import React from 'react';
import { MdOutlineDeliveryDining } from 'react-icons/md';
import { BsBasket3 } from 'react-icons/bs';
import { useTranslations } from 'next-intl';
import DeliveryTimePicker from './DeliveryTimePicker';

interface PayOrderProps {
    userData: UserResponse;
    isLoadingPaymentMethods: boolean;
    paymentMethodsError: any;
    paymentMethods: PaymentMethodResponse[];
    selectedPaymentMethod: number | null;
    setSelectedPaymentMethod: (method: number | null) => void;
    cartResponse?: CartStateResponse | null;
    deliveryTime: string;
    setDeliveryTime: (time: string) => void;
    orderNote: string;
    setOrderNote: (note: string) => void;
    isSubmitting: boolean;
    createOrder: () => void;
    toggleBasketItems: (e: React.MouseEvent) => void;
    toggleEditAddress: (e: React.MouseEvent) => void;
    address: AddressResponseDto | undefined;
    deliveryType: string;
    setDeliveryType: (type: string) => void;
    scheduledDateTime: Date | null;
    setScheduledDateTime: (date: Date | null) => void;
    scheduledTime: string;
    setScheduledTime: (time: string) => void;
    orderTotal?: number;
    totalSavings?: number;
}

export default function PayOrder({
    userData,
    isLoadingPaymentMethods,
    paymentMethodsError,
    paymentMethods,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    cartResponse,
    deliveryTime,
    setDeliveryTime,
    orderNote,
    setOrderNote,
    isSubmitting,
    createOrder,
    toggleBasketItems,
    toggleEditAddress,
    address,
    deliveryType,
    setDeliveryType,
    scheduledDateTime,
    setScheduledDateTime,
    scheduledTime,
    setScheduledTime,
    orderTotal,
    totalSavings
}: PayOrderProps) {
    const t = useTranslations('paymentPage');
    const tAddress = useTranslations('EditOrSetAddress');

    const handleTimeSave = (date: Date, time: string) => {
        setScheduledDateTime(date);
        setScheduledTime(time);
    };

    const handleTimeCancel = () => {
        setDeliveryTime('asap');
        setScheduledDateTime(null);
        setScheduledTime('');
    };

    return (
        <>
            <div className="min-h-[100dvh] bg-white py-6 px-2 sm:px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-15 lg:gap-30">
                        {/* Left Side - Order Form */}
                        <div className="space-y-6">
                            {/* Delivery Type Toggle */}
                            <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6">
                                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                    {t('orderType')}
                                </h2>
                                <div className="relative grid grid-cols-2 rounded-2xl border border-gray-600 bg-white p-1">
                                    {/* Sliding Background */}
                                    <div
                                        className={`absolute top-0 left-0 h-[calc(100%)] w-[calc(50%)] rounded-2xl border border-gray-600 bg-light-brown transition-transform duration-300 ease-in-out ${
                                            deliveryType === 'DELIVERY'
                                                ? 'translate-x-0'
                                                : 'translate-x-full'
                                        }`}
                                    ></div>

                                    {/* DELIVERY Button */}
                                    <button
                                        onClick={() =>
                                            setDeliveryType('DELIVERY')
                                        }
                                        className={`relative z-10 flex items-center justify-center rounded-2xl gap-2 py-3 text-md font-bold transition-colors duration-300 ${
                                            deliveryType === 'DELIVERY'
                                                ? 'text-white'
                                                : 'text-gray-600 hover:text-black'
                                        }`}
                                    >
                                        <MdOutlineDeliveryDining className="h-5 w-5" />
                                        <span className="text-sm">
                                            {t('delivery')}
                                        </span>
                                    </button>

                                    {/* Pickup Button */}
                                    <button
                                        onClick={() =>
                                            setDeliveryType('PICKUP')
                                        }
                                        className={`relative z-10 flex items-center justify-center rounded-2xl gap-2 py-3 text-md font-bold transition-colors duration-300 ${
                                            deliveryType === 'PICKUP'
                                                ? 'text-white'
                                                : 'text-gray-600 hover:text-black'
                                        }`}
                                    >
                                        <BsBasket3 className="h-4 w-4" />
                                        <span className="text-sm">
                                            {t('pickup')}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Delivery Address Section */}
                            {deliveryType === 'DELIVERY' &&
                                (address ? (
                                    <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6">
                                        <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                            {deliveryType === 'DELIVERY'
                                                ? 'Lieferadresse'
                                                : 'Rechnungsadresse'}
                                        </h2>
                                        <div className="flex justify-between bg-gray-50 rounded-md p-4">
                                            <div>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {address?.streetName ||
                                                        ''}{' '}
                                                </p>
                                                <p className="text-sm text-gray-600 mb-3">
                                                    {address?.postalCode || ''},{' '}
                                                    <span className="text-gray-600">
                                                        {address?.localityName ||
                                                            ''}
                                                    </span>
                                                </p>
                                            </div>
                                            <button
                                                onClick={toggleEditAddress}
                                                className="bg-golden-brown hover:bg-golden-brown-hover text-white px-4 py-1 rounded-md text-sm font-medium transition-colors"
                                            >
                                                {t('edit')}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6">
                                        <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                            {deliveryType === 'DELIVERY'
                                                ? 'Lieferadresse'
                                                : 'Rechnungsadresse'}
                                        </h2>
                                        <div className="flex justify-between items-center bg-gray-50 rounded-md p-4">
                                            <div>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {tAddress('noAddresses')}
                                                </p>
                                            </div>
                                            <button
                                                onClick={toggleEditAddress}
                                                className="bg-golden-brown hover:bg-golden-brown-hover text-white px-4 py-3 rounded-md text-sm font-medium transition-colors"
                                            >
                                                {tAddress('addNewAddress')}
                                            </button>
                                        </div>
                                    </div>
                                ))}

                            {/* Payment Methods Section */}
                            <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-3 sm:p-6">
                                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                    {t('selectPaymentMethod')}
                                </h2>
                                {isLoadingPaymentMethods ? (
                                    <div className="flex justify-center py-4">
                                        <Loading />
                                    </div>
                                ) : paymentMethodsError ? (
                                    <div className="text-red-500 text-center py-4">
                                        {t('errorLoadingPaymentMethods')}
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {paymentMethods?.map((method) => {
                                            const isActive =
                                                selectedPaymentMethod ===
                                                method.id;

                                            return (
                                                <button
                                                    key={method.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedPaymentMethod(
                                                            method.id
                                                        );
                                                    }}
                                                    className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-200 ${
                                                        isActive
                                                            ? 'border-golden-brown bg-golden-brown/10 text-golden-brown shadow'
                                                            : 'border-gray-300 hover:border-golden-brown hover:bg-golden-brown/5 text-gray-800'
                                                    }`}
                                                >
                                                    {method.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Delivery Time Section */}
                            <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6">
                                <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                    {deliveryType === 'DELIVERY'
                                        ? t('deliveryTime')
                                        : t('pickupTime')}
                                </h2>
                                <div className="space-y-3">
                                    <label className="flex justify-between items-center space-x-3 cursor-pointer border-1 rounded-lg p-4 hover:bg-gray-100">
                                        <span className="text-gray-800">
                                            {t('asSoonAsPossible')}
                                        </span>
                                        <input
                                            type="radio"
                                            name="deliveryTime"
                                            value="asap"
                                            checked={deliveryTime === 'asap'}
                                            onChange={(e) =>
                                                setDeliveryTime(e.target.value)
                                            }
                                            className="w-4 h-4 text-golden-brown focus:ring-golden-brown"
                                        />
                                    </label>
                                    <label className="flex justify-between items-center space-x-3 cursor-pointer border-1 rounded-lg p-4 hover:bg-gray-100">
                                        <span className="text-gray-800">
                                            {t('scheduleForLater')}
                                        </span>
                                        <input
                                            type="radio"
                                            name="deliveryTime"
                                            value="later"
                                            checked={deliveryTime === 'later'}
                                            onChange={(e) =>
                                                setDeliveryTime(e.target.value)
                                            }
                                            className="w-4 h-4 text-golden-brown focus:ring-golden-brown"
                                        />
                                    </label>
                                    {deliveryTime === 'later' && (
                                        <DeliveryTimePicker
                                            onSave={handleTimeSave}
                                            onCancel={handleTimeCancel}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Order Summary */}
                        <div className="lg:sticky lg:top-6 lg:self-start">
                            <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6">
                                <h2 className="text-xl font-semibold mb-6 text-gray-800">
                                    {t('orderSummary')}
                                </h2>

                                <div className="mb-4">
                                    <p className="text-sm text-gray-600 mb-1">
                                        Ristorante Pizzeria Pinocchio
                                    </p>
                                    <button
                                        onClick={toggleBasketItems}
                                        className="text-sm text-golden-brown font-medium border-b-1 border-dotted border-golden-brown hover:border-solid cursor-pointer"
                                    >
                                        {cartResponse?.itemCount || 0}{' '}
                                        {t('showOrders')}
                                    </button>
                                </div>

                                {/* Order Totals */}
                                <div className="border-t pt-4 space-y-2 ">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">
                                            {t('subtotal')}
                                        </span>
                                        <span className="text-gray-800">
                                            {(totalSavings && totalSavings > 0
                                                ? ((orderTotal || 0) + totalSavings)
                                                : (cartResponse?.total || 0)
                                            ).toFixed(2)}{' '}
                                            CHF
                                        </span>
                                    </div>
                                    {totalSavings != null && totalSavings > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-green-600 font-medium">
                                                {t('campaignDiscount')}
                                            </span>
                                            <span className="text-green-600 font-medium">
                                                -{totalSavings.toFixed(2)} CHF
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">
                                            {t('deliveryFee')}
                                        </span>
                                        <span className="text-gray-800">
                                            0.00 CHF
                                        </span>
                                    </div>
                                    <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                                        <span className="text-gray-800">
                                            {t('total')}
                                        </span>
                                        <span className="text-gray-800">
                                            {(orderTotal ?? cartResponse?.total ?? 0).toFixed(2)}{' '}
                                            CHF
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {/* Order Notes */}
                            <div className="bg-white border-1 border-t-0 border-b-3 border-gray-500/40 shadow-md rounded-xl p-6 mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2 pl-5">
                                    {t('notForCourier')}
                                </label>
                                <textarea
                                    value={orderNote}
                                    onChange={(e) =>
                                        setOrderNote(e.target.value)
                                    }
                                    className="w-full p-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-golden-brown focus:ring-opacity-20 resize-none text-gray-700"
                                    rows={3}
                                    placeholder={t('addNotesPlaceholder')}
                                />
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 space-y-3 ">
                                <button
                                    onClick={createOrder}
                                    disabled={
                                        isSubmitting ||
                                        !selectedPaymentMethod ||
                                        (deliveryType === 'DELIVERY' &&
                                            !address)
                                    }
                                    className={`w-full py-4 px-4 rounded-xl font-semibold text-lg transition-colors duration-200  ${
                                        isSubmitting ||
                                        !selectedPaymentMethod ||
                                        (deliveryType === 'DELIVERY' &&
                                            !address)
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-light-brown hover:bg-light-brown-hover text-white shadow-lg'
                                    }`}
                                >
                                    {isSubmitting
                                        ? t('processingOrder')
                                        : t('completeOrder')}
                                </button>
                                {!selectedPaymentMethod && (
                                    <p className="text-sm text-red-500 text-center">
                                        {t(
                                            'pleaseSelectPaymentMethodToProceed'
                                        )}
                                    </p>
                                )}
                                {deliveryType === 'DELIVERY' && !address && (
                                    <p className="text-sm text-red-500 text-center">
                                        {t('pleaseSelectAddressToProceed')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
