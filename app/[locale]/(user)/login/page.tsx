'use client';
import { convertFormDataToJSON } from '@/utils/functions/form-validation';
import { loginFormAction } from '@/actions/auth/login-form.action';
import { loginFields } from '@/data/login-fields';
import React, { startTransition, useEffect } from 'react';
import { useActionState } from 'react';
import { useLocale } from 'next-intl';
import { LoginComponent } from '@/component/auth-components/login-component/LoginComponent';
import { useLoginAuth } from '@/hooks/useLoginAuth';
import { useSearchParams } from 'next/navigation';
import Loading from '@/component/ui/loading';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useLoading } from '@/contexts/LoadingContext';

export default function Login() {
    const locale = useLocale();
    const initialState = { errors: {} };
    const [state, formAction] = useActionState(loginFormAction, initialState);
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect') || '/';
    const deliveryType = searchParams.get('deliveryType');
    const fullRedirect = deliveryType
        ? `${redirect}?deliveryType=${deliveryType}`
        : redirect;
    const { setGlobalLoading, hideGlobalLoading } = useLoading();

    const {
        login,
        isLoginLoading,
        loginError,
        googleError,
        isGoogleLoginLoading
    } = useLoginAuth(fullRedirect);

    const { width } = useScreenSize({ mobile: 768, desktop: 1024 });

    // Global loading'i data loading state'ine bağla
    useEffect(() => {
        if (width === 0) {
            setGlobalLoading(true, 'login-page');
        } else {
            hideGlobalLoading('login-page');
        }
    }, [width, setGlobalLoading, hideGlobalLoading]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const convertedData = convertFormDataToJSON(formData) as {
            email: string;
            password: string;
        };

        try {
            // Wrap formAction in startTransition
            startTransition(async () => {
                const validationData = {
                    ...convertedData,
                    locale: locale
                };
                formAction(validationData);
            });

            login(convertedData);
        } catch (error) {
            console.error('Error converting form data:', error);
            return;
        }
    };

    const handleProviderLogin = async () => {
        const state = crypto.randomUUID();
        const redirectUri = `${window.location.origin}/auth/callback`;

        localStorage.setItem(
            'oauthPending',
            JSON.stringify({ state, redirect: fullRedirect })
        );
        window.location.href = `${
            process.env.NEXT_PUBLIC_API_URL
        }/Auth/google/login?redirectUri=${encodeURIComponent(
            redirectUri
        )}&state=${state}`;
    };

    if (width === 0) {
        // Loading state while screen size is being detected

        return <Loading />;
    }

    return (
        <LoginComponent
            loginFields={loginFields}
            handleSubmit={handleSubmit}
            handleProviderLogin={handleProviderLogin}
            state={state}
            loading={isLoginLoading}
            isGoogleLoginLoading={isGoogleLoginLoading}
            loginError={loginError}
            googleError={googleError}
        />
    );
}
