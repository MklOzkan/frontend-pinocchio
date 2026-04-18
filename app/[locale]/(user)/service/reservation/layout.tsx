import { generatePageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import React from 'react';

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    return generatePageMetadata(locale, 'reservation', '/service/reservation');
}

export default function ReservationLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
