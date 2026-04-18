import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatedMenuItem } from '@/component/ui/AnimatedMenuItem';
import { IoClose } from 'react-icons/io5';
import { menuInGreetingLinks } from '@/data/menu-in-greeeting-links';

interface DesktopUserMenuProps {
    isOpen: boolean;
    toggleMenu: (e: React.MouseEvent) => void;
    onReservation: (e: React.MouseEvent) => void;
    height?: number;
    width?: number;
}

export default function MenuInGreeting({
    isOpen,
    toggleMenu,
    onReservation,
    height,
    width
}: DesktopUserMenuProps) {
    const t = useTranslations('greetingPage');

    if (height === undefined || width === undefined) {
        return null;
    }

    // Mobil sidebar: width < 768 VEYA height < 600 (landscape mobil)
    const useMobileSidebar = height < 600;

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <>
            <div
                className={`fixed inset-0 z-100 bg-black/50 transition-opacity ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={toggleMenu}
            />
            <aside
                className={`fixed top-2 w-75 xs:w-80 sm:w-96 h-[calc(100dvh-20px)] bg-white transform ${
                    isOpen ? 'translate-x-0 left-2' : '-translate-x-full left-0'
                } transition-transform duration-300 ease-in-out z-110 rounded-xl overflow-hidden flex flex-col`}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-shrink-0 flex flex-row items-center w-full p-3 md:px-8 py-2 md:py-3 text-sm font-semibold text-white border-b shadow-lg bg-light-brown rounded-t-xl">
                        <h2 className="w-full text-sm font-semibold text-white">
                            {t('menuTitle')}
                        </h2>
                        <button
                            type="button"
                            onClick={toggleMenu}
                            className="p-2 hover:bg-amber-800 rounded-full transition-colors text-sm md:text-base"
                            aria-label="Close sidebar"
                        >
                            <IoClose size={24} />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto py-2 px-3 md:px-8">
                        <ul className="w-full">
                            {menuInGreetingLinks.map((link) => (
                                <AnimatedMenuItem
                                    key={link.label}
                                    href={link.href}
                                    variant="slide"
                                    toggleUserMenu={toggleMenu}
                                    onReservation={onReservation}
                                >
                                    {t(`${link.label}`)}
                                </AnimatedMenuItem>
                            ))}
                        </ul>
                    </div>
                </div>
            </aside>
        </>
    );
}
