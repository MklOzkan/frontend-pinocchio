import Link from 'next/link'
import React from 'react'
import { useTranslations } from 'next-intl';

export default function NotFound() {
  const t = useTranslations('NotFound');
  return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
          <h1>{t('title')}</h1>
          <p>{t('message')}</p>
          <div className="group relative inline-block">
              <Link className="" href="/">
                  <span className="text-blue-600 hover:text-blue-800 transition-colors duration-300">
                      {t('goToHome')}
                  </span>
              </Link>
              <span
                  className={`absolute bottom-0 left-0 h-0.5 bg-red-600 w-0 group-hover:w-full transition-all duration-300 ease-out`}
              ></span>
          </div>
      </div>
  );
}
