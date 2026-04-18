import { generatePageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import React from 'react';

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    return generatePageMetadata(locale, 'privacyPolicy', '/privacy-policy');
}

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
