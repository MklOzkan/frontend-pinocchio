"use client"

import React from 'react'
import { useRouter } from '@/hooks/useRouterWithLoading';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { IoPerson } from "react-icons/io5";


export const RegisterHeader = () => {
    const router = useRouter();
    const locale = useLocale();
    const t = useTranslations();
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
      e.preventDefault();
      router.push(`/${locale}/register`);
    };
  return (
      <button
          type="button"
          onClick={handleClick}
          className="w-25 sm:min-w-30 customxs:w-full border-1 border-gray-300 rounded-full bg-light-brown hover:bg-light-brown-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burnt-umber px-1 py-2 text-xs font-small  text-clr-black flex items-center justify-center hover:border-burnt-umber transition-transform duration-200 ease-in-out"
          suppressHydrationWarning={true}
      >
          {t('register')}{' '}
          <IoPerson
              size={25}
              className="ml-0 customxs:ml-3 hidden w-5 customsm:block"
          />
      </button>
  );
}
