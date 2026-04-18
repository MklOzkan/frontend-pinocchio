export interface ZoneAddress {
    postalCode: string;
    cityName: string;
    cantonCode?: string;
    cantonName?: string;
}

export interface DeliveryZoneResponseDto {
    id: number;
    zoneName: string;
    addresses: ZoneAddress[];
    isFree: boolean;
    isEvaluable: boolean;
    minOrderAmount: number;
    description?: string;
}

export type DeliveryZoneStatus =
    | 'FREE_DELIVERY'           // isFree = true, no restrictions
    | 'MIN_ORDER_REQUIRED'      // isFree = false, isEvaluable = false, cart < minOrderAmount
    | 'MIN_ORDER_MET'           // isFree = false, isEvaluable = false, cart >= minOrderAmount
    | 'EVALUABLE_ZONE'          // isEvaluable = true, need to contact restaurant
    | 'NO_DELIVERY'             // Address not in any zone
    | 'NO_ADDRESS'              // User has no addresses
    | 'LOADING'                 // Data is being fetched
    | 'NOT_APPLICABLE';         // orderType is PICKUP or user not logged in

export interface AddressInfo {
    postalCode: string;
    cityName: string;
}

export interface DeliveryZoneCheckResult {
    status: DeliveryZoneStatus;
    zone: DeliveryZoneResponseDto | null;
    minOrderAmount: number;
    currentTotal: number;
    amountNeeded: number;
    canCheckout: boolean;
    message: string | null;
    addressInfo: AddressInfo | null;
}
