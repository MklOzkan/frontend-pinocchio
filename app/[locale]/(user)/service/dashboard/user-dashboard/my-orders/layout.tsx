'use client';
import React from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

export default function MyOrdersLayout({
    children
}: {
    children: React.ReactNode;
}) {
    const { status } = useRequireAuth();
    const pathname = usePathname();
    const router = useRouter();
    const locale = useLocale();
    const t = useTranslations('myOrders');

    const isActiveOrders = pathname.includes('/active-orders');
    const isCompletedOrders = pathname.includes('/completed-orders');

    const handleTabChange = (tab: 'active' | 'completed') => {
        if (tab === 'active') {
            router.push(
                `/${locale}/service/dashboard/user-dashboard/my-orders/active-orders`
            );
        } else {
            router.push(
                `/${locale}/service/dashboard/user-dashboard/my-orders/completed-orders`
            );
        }
    };

    if (status === 'loading') {
        return null;
    }

    return (
        <div className="w-full max-w-[1200px] mx-auto py-4 md:p-4">
            <div className="mb-8">
                <div className="flex gap-4 md:gap-2 border-b-2 border-[#e0e0e0]">
                    <button
                        className={`px-6 py-3 md:px-4 md:py-2 text-base md:text-sm font-semibold border-b-[3px] border-transparent transition-all duration-300 relative -mb-[2px] ${
                            isActiveOrders ||
                            (!isActiveOrders && !isCompletedOrders)
                                ? 'text-[#8b4513] border-b-[#8b4513] bg-[rgba(139,69,19,0.08)]'
                                : 'text-[#666] hover:text-[#8b4513] hover:bg-[rgba(139,69,19,0.05)]'
                        } md:flex-1 md:text-center`}
                        onClick={() => handleTabChange('active')}
                    >
                        {t('activeOrders')}
                    </button>
                    <button
                        className={`px-6 py-3 md:px-4 md:py-2 text-base md:text-sm font-semibold border-b-[3px] border-transparent transition-all duration-300 relative -mb-[2px] ${
                            isCompletedOrders
                                ? 'text-[#8b4513] border-b-[#8b4513] bg-[rgba(139,69,19,0.08)]'
                                : 'text-[#666] hover:text-[#8b4513] hover:bg-[rgba(139,69,19,0.05)]'
                        } md:flex-1 md:text-center`}
                        onClick={() => handleTabChange('completed')}
                    >
                        {t('oldOrders')}
                    </button>
                </div>
            </div>
            <div className="mt-8">{children}</div>
        </div>
    );
}
