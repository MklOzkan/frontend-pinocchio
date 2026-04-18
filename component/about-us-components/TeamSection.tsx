'use client';

import { useTranslations } from 'next-intl';
import Image, { StaticImageData } from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';

import evrenImage from '@/public/assets/about-us/evren.jpeg';
import raffaeleImage from '@/public/assets/about-us/raffaele.jpeg';
import denisaImage from '@/public/assets/about-us/denisa.jpeg';
import agaImage from '@/public/assets/about-us/aga.jpeg';
import azizImage from '@/public/assets/about-us/aziz.jpg';
import elisabethImage from '@/public/assets/about-us/elisabeth.jpeg';
import tolgaImage from '@/public/assets/about-us/tolga.jpeg';

interface TeamMember {
    id: string;
    name: string;
    role: string;
    image: StaticImageData;
}

export default function TeamSection() {
    const t = useTranslations('aboutUsPage');
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const teamMembers: TeamMember[] = [
        {
            id: 'evren',
            name: 'Evren Haciömeroglu',
            role: t('team.members.evren.role'),
            image: evrenImage,
        },
        {
            id: 'raffaele',
            name: 'Raffaele Ianniello',
            role: t('team.members.raffaele.role'),
            image: raffaeleImage,
        },
        {
            id: 'denisa',
            name: 'Denisa Sebökova',
            role: t('team.members.denisa.role'),
            image: denisaImage,
        },
        {
            id: 'aga',
            name: 'Aga Haciömeroglu',
            role: t('team.members.aga.role'),
            image: agaImage,
        },
        {
            id: 'aziz',
            name: 'Aziz Gohari',
            role: t('team.members.aziz.role'),
            image: azizImage,
        },
        {
            id: 'elisabeth',
            name: 'Elisabeth Kouzmina',
            role: t('team.members.elisabeth.role'),
            image: elisabethImage,
        },
        {
            id: 'tolga',
            name: 'Tolga Haciömeroglu',
            role: t('team.members.tolga.role'),
            image: tolgaImage,
        },
    ];

    const checkScrollButtons = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    useEffect(() => {
        checkScrollButtons();
        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener('scroll', checkScrollButtons);
            window.addEventListener('resize', checkScrollButtons);
        }
        return () => {
            if (container) {
                container.removeEventListener('scroll', checkScrollButtons);
            }
            window.removeEventListener('resize', checkScrollButtons);
        };
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 350;
            const newScrollLeft =
                direction === 'left'
                    ? scrollContainerRef.current.scrollLeft - scrollAmount
                    : scrollContainerRef.current.scrollLeft + scrollAmount;

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth',
            });
        }
    };

    return (
        <section className="w-full py-8 md:py-12 lg:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Title */}
                <div className="flex items-center mb-8">
                    <div className="w-1 h-6 bg-light-brown mr-3"></div>
                    <h2 className="text-light-brown text-lg sm:text-xl lg:text-2xl font-medium">
                        {t('team.title')}
                    </h2>
                </div>

                {/* Team Carousel Container */}
                <div className="relative">
                    {/* Left Arrow */}
                    <button
                        onClick={() => scroll('left')}
                        disabled={!canScrollLeft}
                        className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center transition-all duration-300 -ml-2 sm:-ml-5 ${
                            canScrollLeft
                                ? 'opacity-100 hover:bg-light-brown hover:text-white cursor-pointer'
                                : 'opacity-0 cursor-not-allowed pointer-events-none'
                        }`}
                        aria-label="Scroll left"
                    >
                        <IoChevronBack className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Right Arrow */}
                    <button
                        onClick={() => scroll('right')}
                        disabled={!canScrollRight}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center transition-all duration-300 -mr-2 sm:-mr-5 ${
                            canScrollRight
                                ? 'opacity-100 hover:bg-light-brown hover:text-white cursor-pointer'
                                : 'opacity-0 cursor-not-allowed pointer-events-none'
                        }`}
                        aria-label="Scroll right"
                    >
                        <IoChevronForward className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Scrollable Container */}
                    <div
                        ref={scrollContainerRef}
                        className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide py-4 scroll-smooth"
                        style={{ scrollSnapType: 'x mandatory' }}
                    >
                        {teamMembers.map((member) => (
                            <div
                                key={member.id}
                                className="flex-shrink-0 w-[280px] sm:w-[320px] lg:w-[350px] relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group"
                                style={{ scrollSnapAlign: 'start' }}
                            >
                                {/* Image Container */}
                                <div className="relative aspect-[4/5]">
                                    <Image
                                        src={member.image}
                                        alt={member.name}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 640px) 280px, (max-width: 1024px) 320px, 350px"
                                        placeholder="blur"
                                    />

                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                                    {/* Member Info - Overlay on image */}
                                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                                        <h3 className="text-white text-base sm:text-lg font-semibold mb-1">
                                            {member.name}
                                        </h3>
                                        <p className="text-gray-300 text-xs sm:text-sm">
                                            {member.role}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
