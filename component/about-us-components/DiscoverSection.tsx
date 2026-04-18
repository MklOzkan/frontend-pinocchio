'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import meal1Image from '@/public/assets/about-us/meal1.jpeg';
import meal2Image from '@/public/assets/about-us/meal2.jpeg';
import meal3Image from '@/public/assets/about-us/meal3.jpeg';
import meal4Image from '@/public/assets/about-us/meal4.jpeg';

export default function DiscoverSection() {
    const t = useTranslations('aboutUsPage');

    return (
        <section className="w-full py-8 md:py-12 lg:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-16">
                    {/* Images - Overlapping Layout */}
                    <div className="w-full lg:w-1/2">
                        <div className="relative w-full" style={{ minHeight: '500px' }}>
                            {/* Top Left - Large image with blue border */}
                            <div className="absolute top-0 left-0 w-[55%] z-10">
                                <div className="rounded-sm overflow-hidden shadow-lg">
                                    <div className="relative aspect-[3/4]">
                                        <Image
                                            src={meal1Image}
                                            alt="Delicious meal 1"
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 50vw, 25vw"
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Top Right - Medium image */}
                            <div className="absolute top-[5%] right-0 w-[50%] z-20">
                                <div className="rounded-sm overflow-hidden shadow-lg">
                                    <div className="relative aspect-[4/3]">
                                        <Image
                                            src={meal2Image}
                                            alt="Delicious meal 2"
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 45vw, 22vw"
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Left - Medium image */}
                            <div className="absolute bottom-[5%] left-[5%] w-[50%] z-30">
                                <div className="rounded-sm overflow-hidden shadow-lg">
                                    <div className="relative aspect-[4/3]">
                                        <Image
                                            src={meal3Image}
                                            alt="Delicious meal 3"
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 45vw, 22vw"
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Right - Small image */}
                            <div className="absolute bottom-0 right-[10%] w-[40%] z-20">
                                <div className="rounded-sm overflow-hidden shadow-lg">
                                    <div className="relative aspect-square">
                                        <Image
                                            src={meal4Image}
                                            alt="Delicious meal 4"
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 35vw, 18vw"
                                            placeholder="blur"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Text Content */}
                    <div className="w-full lg:w-1/2 lg:pt-8">
                        <h2 className="text-light-brown text-xl sm:text-2xl lg:text-3xl font-semibold mb-4 lg:mb-6">
                            {t('discover.title')}
                        </h2>
                        <div className="space-y-4">
                            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                                {t('discover.paragraph1')}
                            </p>
                            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                                {t('discover.paragraph2')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
