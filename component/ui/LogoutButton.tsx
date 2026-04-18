import React from 'react'
import { useTranslations } from 'next-intl';
import { MdLogout } from 'react-icons/md';
import { useAuth } from '@/hooks/useAuth';

export const LogoutButton = () => {
    const t = useTranslations();
    const { logout, logoutLoading } = useAuth();

    const handleLogout = async (
        e: React.MouseEvent<HTMLButtonElement>
    ): Promise<void> => {
        e.preventDefault();

        logout();
    };

  return (
      <button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          className="w-full rounded-xl bg-none hover:bg-light-brown-hover transition-colors shadow-xl px-2 py-4 text-md font-small  text-clr-black flex items-center justify-start hover:scale-102 transition-transform duration-200 ease-in-out"
          suppressHydrationWarning={true}
      >
          <MdLogout
              aria-label={t('logout')}
              size={30}
              className="mr-3  hidden customxs:block"
          />
          {t('logout')}
      </button>
  );
}
