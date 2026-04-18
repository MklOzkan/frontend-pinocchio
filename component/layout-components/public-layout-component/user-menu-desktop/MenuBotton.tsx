import { MouseEvent } from 'react';
import { IoPerson } from 'react-icons/io5';

interface MenuButtonProps {
    toggleUserMenu: (e: MouseEvent) => void;
}

export default function MenuButton({ toggleUserMenu }: MenuButtonProps) {

    return (
            <button
                onClick={toggleUserMenu}
                type="button"
                className="relative min-w-9 h-9 lg:min-w-10 lg:h-10 rounded-full bg-golden-brown border border-gray-300 flex items-center justify-center hover:border-golden-brown hover:border-3 transition-all ease-in-out duration-200 transition-colors text-white hover:bg-white hover:text-golden-brown"
            >
                {''}
                <IoPerson size={25}  />
            </button>
    );
}
