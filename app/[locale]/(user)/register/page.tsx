'use client';

import RegisterForm from '@/component/auth-components/register-component/RegisterForm';
import Loading from '@/component/ui/loading';
import { useScreenSize } from '@/hooks/useScreenSize';

export default function Register() {
    const { width } = useScreenSize();

    if (width === 0) {
        return <Loading />;
    }
    return (
        <main className="w-full">
            <RegisterForm />
        </main>
    );
}
