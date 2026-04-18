'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import pinocchioIllustration from '@/public/assets/about-us/pinocchio-illustration.png';

export default function CTASection() {
    const t = useTranslations('aboutUsPage');
    const locale = useLocale();

    return (
        <section className="w-full py-12 md:py-16 lg:py-20 bg-light-brown relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Mobile Layout: Image top, text bottom */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
                    {/* Pinocchio Illustration - Shows first on mobile */}
                    <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 lg:w-64 lg:h-64 flex-shrink-0 order-1 md:order-2">
                        <Image
                            src={pinocchioIllustration}
                            alt="Pinocchio illustration"
                            fill
                            className="object-contain"
                            sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, (max-width: 1024px) 224px, 256px"
                        />
                    </div>

                    {/* Text Content - Shows second on mobile */}
                    <div className="text-start md:text-center md:text-left order-2 md:order-1">
                        <h2 className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold mb-2 md:mb-3">
                            {t('cta.title')}
                        </h2>
                        <p className="text-white/90 text-sm sm:text-base md:text-lg mb-4 md:mb-6">
                            {t('cta.subtitle')}
                        </p>
                        <Link
                            href={`/${locale}/service/reservation`}
                            className="inline-block bg-transparent border-2 border-white text-white px-6 py-2 md:px-8 md:py-3 rounded-full font-medium text-sm md:text-base hover:bg-white hover:text-light-brown transition-all duration-300"
                        >
                            {t('cta.button')}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
