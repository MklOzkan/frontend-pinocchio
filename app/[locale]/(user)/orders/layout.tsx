import { generatePageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import React from 'react';
import OrdersLayoutClient from '@/component/order-components/OrdersLayoutClient';

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    return generatePageMetadata(locale, 'orders', '/orders');
}

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
    return <OrdersLayoutClient>{children}</OrdersLayoutClient>;
}
