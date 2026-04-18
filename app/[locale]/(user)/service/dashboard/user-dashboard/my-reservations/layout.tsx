'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useScreenSize } from '@/hooks/useScreenSize';
import ReservationHeader from '@/component/protected-components/my-reservations-components/ReservationHeader';

interface ReservationsLayoutProps {
    children: React.ReactNode;
}

export default function ReservationsLayout({
    children
}: ReservationsLayoutProps) {
    const router = useRouter();
    const { width } = useScreenSize();

    const handleCreateNew = () => {
        // Navigate to reservation creation page or open modal
        router.push('/service/reservation');
    };

    // Show loading state while determining screen size
    if (width === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="">
            <div className="max-w-4xl mx-auto md:px-6">
                <ReservationHeader onCreateNew={handleCreateNew} />
                {children}
            </div>
        </div>
    );
}
