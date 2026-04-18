import React from 'react';
import { useTranslations } from 'next-intl';
import { AnimatedMenuItem } from '@/component/ui/AnimatedMenuItem';
import { userMenuLinks } from '@/data/user-menu-links';
import { useAuth } from '@/hooks/useAuth';
import { MdLogout } from 'react-icons/md';
import { IoClose } from 'react-icons/io5';
import { useAppAuth } from '@/hooks/useAppAuth';

interface DesktopUserMenuProps {
    isOpen: boolean;
    isMobile: boolean;
    toggleUserMenu: (e: React.MouseEvent) => void;
    onToggleDeliveryZonesModal?: (e: React.MouseEvent) => void;
}

export default function DesktopUserMenu({
    isOpen,
    toggleUserMenu,
    onToggleDeliveryZonesModal
}: DesktopUserMenuProps) {
    const { firstName, lastName } = useAppAuth();
    const t = useTranslations();
    const { logout, logoutLoading } = useAuth();
    const lastNameInitial = lastName ? `${lastName.charAt(0)}.` : '';

    const handleLogout = async (
        e: React.MouseEvent<HTMLButtonElement>
    ): Promise<void> => {
        e.preventDefault();

        logout();
    };

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-110 transition-opacity duration-900"
                    onClick={toggleUserMenu}
                ></div>
            )}

            <aside
                className={`fixed top-2 w-80 sm:w-96 h-[calc(100dvh-20px)] bg-white transform ${
                    isOpen
                        ? 'translate-x-0 right-2'
                        : 'translate-x-full right-0'
                } transition-transform duration-1200 ease-in-out z-110 rounded-xl`}
            >
                <div className="flex flex-col w-full h-full">
                    <div className="flex-shrink-0 flex flex-row items-center w-full p-3 md:px-8 py-2 md:py-3 text-sm font-semibold text-white border-b shadow-lg bg-light-brown rounded-t-xl">
                        <h2 className="w-full text-sm font-semibold text-white">
                            {`${t('hello')}, ${firstName} ${lastNameInitial}`.trim()}
                        </h2>
                        <button
                            type="button"
                            onClick={toggleUserMenu}
                            className="p-2 hover:bg-amber-800 rounded-full transition-colors text-sm md:text-base"
                            aria-label="Close sidebar"
                        >
                            <IoClose size={24} />
                        </button>
                    </div>
                    <div className="flex flex-1 min-h-0 overflow-y-auto w-full py-2 px-3 md:px-8">
                        <ul className="w-full">
                            {userMenuLinks.map((link) => (
                                <AnimatedMenuItem
                                    key={link.label}
                                    href={link.href}
                                    variant="slide"
                                    toggleUserMenu={toggleUserMenu}
                                    onToggleDeliveryZonesModal={
                                        onToggleDeliveryZonesModal
                                    }
                                >
                                    {t(`userMenu.${link.label}`)}
                                </AnimatedMenuItem>
                            ))}
                        </ul>
                    </div>
                    <div className="flex-shrink-0 w-full px-3 md:px-8 py-2 md:py-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={(
                                e: React.MouseEvent<HTMLButtonElement>
                            ) => {
                                e.preventDefault();
                                handleLogout(e);
                                toggleUserMenu(e);
                            }}
                            disabled={logoutLoading}
                            className="w-full rounded-xl bg-light-brown/90 hover:bg-light-brown-hover transition-colors shadow-xl px-2 py-2 md:py-4 text-md font-small text-white flex items-center justify-start hover:scale-102 transition-transform duration-200 ease-in-out"
                            suppressHydrationWarning={true}
                        >
                            <MdLogout
                                aria-label={t('logout')}
                                size={30}
                                className="mr-3 w-6 md:w-8"
                            />
                            {t('logout')}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
