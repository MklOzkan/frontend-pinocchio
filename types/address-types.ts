

export interface CreateAddressDto {
    isDefault: boolean;
    addressName: string;
    streetName: string;
    countryCode: string;
    countryName: string;
    buildingNumber: string;
    apartmentNumber: string;
    cantonId: string;
    cantonName: string;
    localityId: string;
    localityName: string;
    postalCode: string;
    userId: number;
}

export interface AddressResponseDto {
    id: number;
    isDefault: boolean;
    addressName: string;
    streetName: string;
    countryCode: string;
    countryName: string;
    buildingNumber: string;
    apartmentNumber: string;
    cantonId: string;
    cantonName: string;
    localityId: string;
    localityName: string;
    postalCode: string;
    userId: number;
}
