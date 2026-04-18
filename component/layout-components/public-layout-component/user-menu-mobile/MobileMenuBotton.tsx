import { MouseEvent } from 'react';
import { IoPerson } from 'react-icons/io5';

interface MobileMenuButtonProps {
    toggleUserMenu: (e: MouseEvent) => void;
}

export default function MobileMenuButton({
    toggleUserMenu
}: MobileMenuButtonProps) {
    return (
        <div
            className="relative inline-block"
            onClick={toggleUserMenu}
        >
            <div className="w-full items-center justify-center flex">
                <button
                    type="button"
                    className="min-w-8 h-8 xs:min-w-10 xs:h-10 border-1 border-gray-300 rounded-full bg-light-brown hover:bg-light-brown-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 px-1 py-1 text-xs font-small  text-white flex items-center justify-center hover:scale-105 transition-transform duration-200 ease-in-out"
                    suppressHydrationWarning={true}
                >
                    {}
                    <IoPerson size={18}/>
                </button>
            </div>
        </div>
    );
}
