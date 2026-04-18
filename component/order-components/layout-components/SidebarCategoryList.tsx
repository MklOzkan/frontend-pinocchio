import { Category } from '@/types/category-product-types';
import React, { useEffect } from 'react';
import { IoIosArrowForward } from 'react-icons/io';
import { IoClose } from 'react-icons/io5';
import { useTranslations } from 'next-intl';
import { useOrdersContext } from '@/contexts/OrdersContext';

interface DesktopHeaderProps {
    isOpen?: boolean;
    categories?: Category[];
    selectedCategory?: string;
    onCategorySelect: (categoryId: string) => void;
    toggleUserMenu: () => void;
}

export default function SidebarCategoryList({
    isOpen = false,
    categories = [],
    selectedCategory,
    onCategorySelect,
    toggleUserMenu
}: DesktopHeaderProps) {
    const t = useTranslations('ordersPage');
    const { visibleCategory, scrollToCategory } = useOrdersContext();

    // Use visibleCategory for highlighting
    const activeCategory = visibleCategory || selectedCategory;

    // Body scroll lock
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Handle category click - scroll to section and close sidebar
    const handleCategoryClick = (categoryId: string) => {
        scrollToCategory(categoryId);
        toggleUserMenu();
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
                className={`fixed top-2 w-64 sm:w-80 h-[calc(100dvh-20px)] bg-white transform ${
                    isOpen ? 'translate-x-0 left-2' : '-translate-x-full left-0'
                } transition-transform duration-1200 ease-in-out z-110 rounded-xl overflow-hidden flex flex-col`}
            >
                <div className="flex flex-col h-full">
                    <div className="flex-shrink-0 flex flex-row items-center w-full p-3 md:px-8 py-2 md:py-3 text-sm font-semibold text-white border-b shadow-lg bg-light-brown rounded-t-xl">
                        <h2 className="w-full text-sm font-semibold text-white">
                            {t('categories')}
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
                    <div className="flex-1 overflow-y-auto py-2 px-3 md:px-8">
                        <ul className="w-full">
                            {categories.map((category) => (
                                <li
                                    key={category.id}
                                    className={`w-full group relative overflow-hidden ${activeCategory === String(category.id) ? 'bg-light-brown text-white rounded-lg' : ''}`}
                                >
                                    <button
                                        onClick={() => {
                                            handleCategoryClick(
                                                String(category.id)
                                            );
                                        }}
                                        className={`w-full block shadow-md py-1 text-md text-gray-700 relative transition-colors duration-200 group-hover:text-white hover:text-white text-left ${activeCategory === String(category.id) ? 'text-white' : ''}`}
                                    >
                                        {/* Animated background highlight */}
                                        <span
                                            className={`absolute left-0 top-0 bg-light-brown z-0 rounded-lg w-0 group-hover:w-full h-full group-hover:h-full transition-all duration-500 ease-in-out text-white ${
                                                activeCategory ===
                                                String(category.id)
                                                    ? 'bg-light-brown text-white'
                                                    : ''
                                            }`}
                                        ></span>
                                        <div className="flex w-full items-center justify-between text-md relative z-10 group-hover:text-white hover:text-white shadow-md py-2 md:py-3 px-2">
                                            <span className="group-hover:text-white hover:text-white">
                                                {category.name}
                                            </span>
                                            <span className="text-md group-hover:text-white hover:text-white">
                                                <IoIosArrowForward size={20} />
                                            </span>
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </aside>
        </>
    );
}
