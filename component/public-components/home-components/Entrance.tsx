import Image from 'next/image';
import React from 'react';
import pizzaImage from '/public/assets/images/pizza1.jpg';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function Entrance() {
    const t = useTranslations('homePage.entrance');
    const { customerId, isAuthenticated } = useAppAuth();
    const router = useRouter();
    const locale = useLocale();

    const handleOrderClick = () => {
        if (isAuthenticated && customerId) {
            router.push(`/${locale}/service/dashboard/orders`);
        } else {
            router.push(`/${locale}/login?redirect=/service/dashboard/orders`);
        }
    };

    return (
        <div className="relative w-full h-[323px] flex items-center justify-center bg-light-brown">
            <div className="relative w-0 sm:w-1/2 h-full">
                <Image
                    src={pizzaImage}
                    alt="Restaurant Background"
                    fill
                    className="object-cover object-center"
                    priority
                    quality={90}
                    sizes="50vw"
                />
            </div>
            <div className="flex flex-col justify-center items-center w-full sm:w-1/2 h-full">
                <h2 className="text-white text-md md:text-xl xl:text-3xl font-bold mb-4 text-center px-0 md:px-10 lg:px-20">
                    {t('title')}
                </h2>
                <p className="text-white mb-6 text-sm md:text-md xl:text-lg text-center px-2 md:px-6 lg:px-10">
                    {t('description')}
                </p>
                <div className="flex gap-4 text-center">
                    <Link
                        href="service/reservation"
                        className="px-2 md:px-6 py-2 rounded-full border-light-brown text-white font-small md:font-semibold border-2  hover:bg-light-brown transition"
                    >
                        {t('nowReserve')}
                    </Link>
                    <button
                        onClick={handleOrderClick}
                        className="px-2 md:px-6 py-2 border-2 border-burnt-umber rounded-full bg-light-brown text-white font-medium md:font-semibold hover:border-2 hover:border-light-brown hover:bg-light-brown transition"
                    >
                        {t('onlineOrder')}
                    </button>
                </div>
            </div>
        </div>
    );
}
