import React from 'react';
import { useTranslations } from 'next-intl';

interface LoginQuestionProps {
    onLogin: () => void;
    onRegister: () => void;
    onContinueWithoutLogin: () => void;
    isOpen: boolean;
    onToggleSidebar: (e: React.MouseEvent) => void;
}

export default function LoginQuestion({
    onLogin,
    onRegister,
    onContinueWithoutLogin,
    isOpen,
    onToggleSidebar
}: LoginQuestionProps) {
    const t = useTranslations('greetingPage');
    // Handle backdrop click
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onToggleSidebar(e);
        }
    };
    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center transition-opacity duration-300"
                    onClick={handleBackdropClick}
                >
                    <div className="bg-white rounded-lg shadow-lg w-11/12 max-w-xl mx-auto flex flex-col items-center gap-4 animate-fadeIn p-6">
                        <div className="bg-white px-4 py-6 w-full">
                            <h2 className="text-md sm:text-xl font-semibold text-gray-800 text-center">
                                {t('reservationText')}
                                <br />
                                <br />
                                {t('noAccountText')}
                            </h2>
                        </div>
                        <div className="flex flex-col justify-center items-center gap-3 w-full">
                            <div className="flex flex-row justify-center items-center gap-3 w-full">
                                <button
                                    type="button"
                                    onClick={onLogin}
                                    className="bg-light-brown hover:bg-white text-white hover:text-burnt-umber hover:border-burnt-umber border-2 border-transparent font-medium py-2 px-4 rounded-xl transition-colors w-full"
                                >
                                    {t('login')}
                                </button>
                                <button
                                    type="button"
                                    onClick={onRegister}
                                    className="bg-light-brown hover:bg-white text-white hover:text-burnt-umber hover:border-burnt-umber border-2 border-transparent font-medium py-2 px-4 rounded-xl transition-colors w-full"
                                >
                                    {t('register')}
                                </button>
                            </div>
                            <div className="flex w-full justify-center">
                                <button
                                    type="button"
                                    onClick={onContinueWithoutLogin}
                                    className="bg-gray-200 hover:bg-light-brown text-burnt-umber hover:text-white font-medium py-2 px-4 rounded-xl transition-colors w-full"
                                >
                                    {t('proceedWithoutLogin')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
