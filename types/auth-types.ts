export interface User {
    id: string;
    name: string;
    email: string;
    role: 'CUSTOMER' | 'GUEST';
    createdAt: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface GoogleLoginCredentials {
    code: string;
    state: string;
    redirectUri: string;
}

export interface RegisterCredentials {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface Response {
    ok: boolean | null;
    message: string;
    errors: Record<string, string>;
}

export interface LoginFormState {
    errors?: {
        common?: string;
        email?: string[];
        password?: string[];
    };
    ok?: boolean;
    message?: string;
}

export interface LoginComponentProps {
    loginFields: Array<{
        name: string;
        label: string;
        type: string;
        placeholder: string;
    }>;
    handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
    handleProviderLogin: () => void;
    state: LoginFormState | undefined;
    loginError: Error | null;
    googleError: Error | null;
    loading: boolean;
    isGoogleLoginLoading?: boolean;
}

export interface FormFieldProps {
    loginFields: Array<{
        name: string;
        label: string;
        type: string;
        placeholder: string;
        autoComplete?: string;
    }>;
    handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
    state: LoginFormState | undefined;
    loginError: Error | null;
    loading: boolean;
}

export interface AuthResponse {
    status: string;
    message: string;
    accessToken?: string;
    refreshToken?: string;
    customerId?: number;
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    isEmailVerified?: boolean;
    isUserNew?: boolean;
    loginType: 'credentials' | 'google';
    hasGoogleAccount?: boolean;
    hasPassword?: boolean;
    securityToken?: string;
}

export interface ChangePasswordDto {
    currentPassword: string;
    newPassword: string;
}

export interface SetPasswordDto {
    newPassword: string;
    securityToken: string;
}
