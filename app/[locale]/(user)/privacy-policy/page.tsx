'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { IoArrowUp } from 'react-icons/io5';
import {
    ShieldCheck,
    MapPin,
    Mail,
    Phone,
    Cookie,
    MessageSquare,
    Map,
    Facebook,
    Instagram,
    Youtube,
    ShoppingCart,
    Type,
    RefreshCcw,
    Info,
    Globe
} from 'lucide-react';
import Link from 'next/link';
import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';

const PrivacyPolicy = () => {
    const t = useTranslations('privacyPolicyPage');
    const { info } = useRestaurantInfo();
    const lastUpdate = '21.06.2021';
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [nearFooter, setNearFooter] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const distanceFromBottom = document.documentElement.scrollHeight - scrollY - window.innerHeight;
            const footer = document.querySelector('footer');
            const footerHeight = footer ? footer.getBoundingClientRect().height : 100;

            setShowScrollTop(scrollY > 300);
            setNearFooter(distanceFromBottom < footerHeight);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    return (
        <>
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-900 selection:bg-blue-100">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <header className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full mb-4">
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
                        {t('title')}
                    </h1>
                    <p className="mt-4 text-slate-500 font-medium">
                        {t('lastUpdateLabel')}: {lastUpdate}
                    </p>
                </header>

                <div className="space-y-6">
                    {/* 1. Responsible Party */}
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-blue-700 underline decoration-blue-200 underline-offset-8">
                            <Info size={20} /> {t('responsible.title')}
                        </h2>
                        <p className="mb-6 text-slate-600 italic leading-relaxed">
                            {t('responsible.description')}
                        </p>
                        <div className="grid md:grid-cols-2 gap-6 bg-slate-50 rounded-xl p-6 border border-slate-200">
                            <div className="space-y-2">
                                <p className="font-bold text-lg text-slate-900 underline decoration-blue-500 underline-offset-4">
                                    {info.ownerName}
                                </p>
                                <p className="flex items-start gap-2 text-slate-600">
                                    <MapPin
                                        size={18}
                                        className="mt-1 shrink-0 text-slate-400"
                                    />
                                    <span>
                                        {info.street}, {info.streetNo} <br />
                                        {info.postalCode} {info.city}
                                    </span>
                                </p>
                            </div>
                            <div className="space-y-3">
                                <a
                                    href="tel:+41719513651"
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                    <Phone size={18} /> {info.phone}
                                </a>
                                <a
                                    href="mailto:info@pinocchio-oberuzwil.ch"
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                    <Mail size={18} />{' '}
                                    {info.email}
                                </a>
                                <a
                                    href="https://www.pinocchio-oberuzwil.ch/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                    <Globe size={18} />{' '}
                                    {info.website?.replace(/^https?:\/\//, '')}
                                </a>
                            </div>
                        </div>
                    </section>

                    {/* 2. General Notice */}
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 prose prose-slate max-w-none">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            {t('general.title')}
                        </h2>
                        <div className="space-y-4 text-slate-700 leading-relaxed">
                            <p>{t('general.p1')}</p>
                            <p>{t('general.p2')}</p>
                            <div className="bg-amber-50 border-l-4 border-amber-400 p-5 my-6 text-sm text-amber-900 rounded-r-xl">
                                <strong>{t('general.noticeLabel')}:</strong>{' '}
                                {t('general.notice')}
                            </div>
                            <p>{t('general.p3')}</p>
                        </div>
                    </section>

                    {/* 3. Cookies */}
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                            <Cookie size={24} className="text-blue-500" />{' '}
                            {t('cookies.title')}
                        </h2>
                        <div className="space-y-4 text-slate-700 leading-relaxed text-[15px]">
                            <p>{t('cookies.p1')}</p>
                            <p>
                                {t('cookies.p2Start')}{' '}
                                <a
                                    href="http://www.aboutads.info/choices/"
                                    className="text-blue-600 font-medium underline"
                                >
                                    aboutads.info
                                </a>{' '}
                                {t('cookies.p2Middle')}{' '}
                                <a
                                    href="http://www.youronlinechoices.com/"
                                    className="text-blue-600 font-medium underline"
                                >
                                    youronlinechoices.com
                                </a>{' '}
                                {t('cookies.p2End')}
                            </p>
                        </div>
                    </section>

                    {/* 4. Contact Form & Spam Mails */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
                                <MessageSquare
                                    className="text-green-600"
                                    size={20}
                                />{' '}
                                {t('contactForm.title')}
                            </h2>
                            <p className="text-sm leading-relaxed text-slate-700">
                                {t('contactForm.text')}
                            </p>
                        </section>

                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-red-700">
                                <ShieldCheck size={20} /> {t('spamMails.title')}
                            </h2>
                            <p className="text-sm leading-relaxed text-slate-700">
                                {t('spamMails.text')}
                            </p>
                        </section>
                    </div>

                    {/* 5. Third-Party Services */}
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold mb-8 border-b border-slate-100 pb-4">
                            {t('thirdParty.title')}
                        </h2>

                        <div className="space-y-10">
                            {/* Google Maps */}
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="p-3 bg-red-50 rounded-xl self-start">
                                    <Map className="text-red-600" size={24} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-3">
                                        {t('thirdParty.googleMaps.title')}
                                    </h3>
                                    <div className="text-[15px] text-slate-700 space-y-3 leading-relaxed">
                                        <p>{t('thirdParty.googleMaps.p1')}</p>
                                        <p>{t('thirdParty.googleMaps.p2')}</p>
                                        <p>
                                            {t('thirdParty.googleMaps.p3Start')}{' '}
                                            <a
                                                href="http://www.google.de/intl/de/policies/privacy"
                                                className="text-blue-600 underline"
                                            >
                                                www.google.de/intl/de/policies/privacy
                                            </a>
                                            {t('thirdParty.googleMaps.p3End')}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Facebook */}
                            <div className="flex flex-col md:flex-row gap-4 border-t border-slate-50 pt-8">
                                <div className="p-3 bg-blue-50 rounded-xl self-start">
                                    <Facebook
                                        className="text-blue-700"
                                        size={24}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-3">
                                        {t('thirdParty.facebook.title')}
                                    </h3>
                                    <p className="text-[15px] text-slate-700 leading-relaxed">
                                        {t('thirdParty.facebook.textStart')}{' '}
                                        <a
                                            href="https://de-de.facebook.com/about/privacy"
                                            className="text-blue-600 underline"
                                        >
                                            facebook.com/about/privacy
                                        </a>
                                        {t('thirdParty.facebook.textEnd')}
                                    </p>
                                </div>
                            </div>

                            {/* Instagram */}
                            <div className="flex flex-col md:flex-row gap-4 border-t border-slate-50 pt-8">
                                <div className="p-3 bg-pink-50 rounded-xl self-start">
                                    <Instagram
                                        className="text-pink-600"
                                        size={24}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-3">
                                        {t('thirdParty.instagram.title')}
                                    </h3>
                                    <p className="text-[15px] text-slate-700 leading-relaxed">
                                        {t('thirdParty.instagram.textStart')}{' '}
                                        <a
                                            href="http://instagram.com/about/legal/privacy/"
                                            className="text-blue-600 underline"
                                        >
                                            instagram.com/about/legal/privacy/
                                        </a>
                                    </p>
                                </div>
                            </div>

                            {/* Adobe Fonts */}
                            <div className="flex flex-col md:flex-row gap-4 border-t border-slate-50 pt-8">
                                <div className="p-3 bg-slate-100 rounded-xl self-start">
                                    <Type
                                        className="text-slate-800"
                                        size={24}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-3">
                                        {t('thirdParty.adobeFonts.title')}
                                    </h3>
                                    <p className="text-[15px] text-slate-700 leading-relaxed">
                                        {t('thirdParty.adobeFonts.text')}
                                    </p>
                                </div>
                            </div>

                            {/* YouTube */}
                            <div className="flex flex-col md:flex-row gap-4 border-t border-slate-50 pt-8">
                                <div className="p-3 bg-red-100 rounded-xl self-start">
                                    <Youtube
                                        className="text-red-700"
                                        size={24}
                                    />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-3">
                                        {t('thirdParty.youtube.title')}
                                    </h3>
                                    <div className="text-[15px] text-slate-700 space-y-3 leading-relaxed">
                                        <p>{t('thirdParty.youtube.p1')}</p>
                                        <p>
                                            {t('thirdParty.youtube.p2Start')}{' '}
                                            <a
                                                href="https://www.youtube.com/static?gl=de&template=terms&hl=de"
                                                className="text-blue-600 underline"
                                            >
                                                youtube.com/terms
                                            </a>
                                            {t('thirdParty.youtube.p2End')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 6. Online Shop */}
                    <section className="bg-slate-900 rounded-3xl p-8 shadow-xl text-slate-200">
                        <h2 className="text-2xl font-bold flex items-center gap-2 mb-8 text-white">
                            <ShoppingCart size={28} className="text-blue-400" />{' '}
                            {t('onlineShop.title')}
                        </h2>
                        <div className="space-y-6 text-[14px] md:text-[15px] leading-relaxed opacity-90">
                            <p>{t('onlineShop.p1')}</p>
                            <p>{t('onlineShop.p2')}</p>
                            <p>{t('onlineShop.p3')}</p>
                            <p>{t('onlineShop.p4')}</p>
                            <p>{t('onlineShop.p5')}</p>
                            <p>{t('onlineShop.p6')}</p>
                        </div>
                    </section>

                    {/* 7. Changes & Questions */}
                    <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 space-y-8">
                        <div>
                            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                                <RefreshCcw
                                    size={20}
                                    className="text-blue-600"
                                />{' '}
                                {t('changes.title')}
                            </h2>
                            <p className="text-slate-700 leading-relaxed italic">
                                {t('changes.text')}
                            </p>
                        </div>

                        <div className="pt-8 border-t border-slate-100">
                            <h2 className="text-xl font-bold mb-4">
                                {t('questions.title')}
                            </h2>
                            <p className="text-slate-700 leading-relaxed">
                                {t('questions.text')}
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
                            <span className="font-semibold text-slate-900">
                                {t('footer.cityDate')}
                            </span>
                            <Link
                                href="https://swissanwalt.ch"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-slate-400 hover:text-blue-600 transition-colors"
                            >
                                {t('footer.source')}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <button
            type="button"
            onClick={scrollToTop}
            className={`fixed right-6 md:right-8 xl:right-[calc((100vw-896px)/2-64px)] z-50 w-12 h-12 bg-light-brown text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:bg-golden-brown active:scale-95 ${
                nearFooter ? 'bottom-46' : 'bottom-8'
            } ${
                showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
            }`}
            aria-label="Scroll to top"
        >
            <IoArrowUp className="w-6 h-6" />
        </button>
        </>
    );
};

export default PrivacyPolicy;
