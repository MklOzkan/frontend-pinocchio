'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import togetherImage from '@/public/assets/about-us/together.jpeg';

export default function HeroSection() {
    const t = useTranslations('aboutUsPage');

    return (
        <section className="w-full py-8 md:py-12 lg:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
                    {/* Text Content */}
                    <div className="w-full lg:w-1/2 order-2 lg:order-1">
                        <h1 className="text-light-brown text-2xl sm:text-3xl lg:text-4xl font-semibold mb-4 lg:mb-6">
                            {t('hero.title')}
                        </h1>
                        <p className="text-gray-700 text-sm sm:text-base lg:text-lg leading-relaxed">
                            {t('hero.description')}
                        </p>
                    </div>

                    {/* Image */}
                    <div className="w-full lg:w-1/2 order-1 lg:order-2">
                        <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={togetherImage}
                                alt={t('hero.imageAlt')}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                                priority
                                placeholder="blur"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
