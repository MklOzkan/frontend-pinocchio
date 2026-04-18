export interface UserResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  addresses: Address[];
}

export interface Address {
    id: number;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
}

export interface UpdateUserParams {
    id: number;
    userData: {
        firstName: string;
        lastName: string;
        email: string;
        phone?: string;
    };
}


export interface UserFormValues {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
}
