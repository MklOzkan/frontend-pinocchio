import { MouseEvent } from 'react';
import { IoPerson } from 'react-icons/io5';

interface MenuButtonProps {
    toggleUserMenu: (e: MouseEvent) => void;
}

export default function MenuButtonGreeting({ toggleUserMenu }: MenuButtonProps) {

    return (
        <div
            className="relative inline-block"
            onClick={toggleUserMenu}
        >
            <div className="w-full items-center justify-center flex">
                <button
                    type="button"
                    className="w-20 customxs:w-full border-1 border-gray-300 rounded-full bg-light-brown hover:bg-light-brown-hover transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 px-2 py-2 text-xs font-small  text-clr-black flex items-center justify-center hover:scale-105 transition-transform duration-200 ease-in-out"
                >
                    {''}
                    <IoPerson size={25} className="w-20 customxs:block" />
                </button>
            </div>
            {}
        </div>
    );
}
