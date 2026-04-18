import Link from 'next/link';
import React from 'react';

export default function EmailChanged() {
    return (
        <main className="flex flex-col gap-6 px-10 min-h-[100dvh] justify-center items-center">
            <h1 className="text-3xl font-bold text-center text-burnt-umber">
                Your email has been successfully changed!
            </h1>
            <p className="text-lg text-center text-gray-700">
                To be able to log in, please check your new email inbox and
                verify your new email address by clicking on the verification
                link we have sent you.
            </p>
            <Link
                href={'/'}
                className="bg-light-brown text-xl text-white py-4 rounded-full w-full max-w-xs mt-4 text-center"
            >
                Home
            </Link>
        </main>
    );
}
