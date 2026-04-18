'use client';

import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode
} from 'react';
import { CookieConsent, CookiePreferences } from '@/types/cookie-types';
import { cookieService } from '@/services/cookieService';

interface CookieContextType {
    preferences: CookiePreferences | null;
    showBanner: boolean;
    acceptAll: () => void;
    acceptNecessary: () => void;
    updatePreferences: (consent: CookieConsent) => void;
    openSettings: () => void;
    closeSettings: () => void;
    showSettings: boolean;
}

const CookieContext = createContext<CookieContextType | undefined>(undefined);

export function CookieProvider({ children }: { children: ReactNode }) {
    const [preferences, setPreferences] = useState<CookiePreferences | null>(
        null
    );
    const [showBanner, setShowBanner] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    useEffect(() => {
        const stored = cookieService.getConsent();

        if (!stored) {
            // İlk ziyaret - banner göster
            setShowBanner(true);
            // Varsayılan consent uygula
            const defaultConsent = cookieService.getDefaultConsent();
            cookieService.applyConsent(defaultConsent);
        } else {
            // Mevcut consent'i uygula
            setPreferences(stored);
            cookieService.applyConsent(stored.consent);
        }
    }, []);

    const acceptAll = () => {
        const consent: CookieConsent = {
            necessary: true,
            functional: true,
            analytics: true,
            marketing: true,
            timestamp: Date.now(),
            version: '1.0'
        };
        cookieService.setConsent(consent);
        setPreferences({ consent, hasInteracted: true });
        setShowBanner(false);
    };

    const acceptNecessary = () => {
        const consent = cookieService.getDefaultConsent();
        cookieService.setConsent(consent);
        setPreferences({ consent, hasInteracted: true });
        setShowBanner(false);
    };

    const updatePreferences = (consent: CookieConsent) => {
        cookieService.setConsent(consent);
        setPreferences({ consent, hasInteracted: true });
        setShowBanner(false);
        setShowSettings(false);
    };

    return (
        <CookieContext.Provider
            value={{
                preferences,
                showBanner,
                acceptAll,
                acceptNecessary,
                updatePreferences,
                openSettings: () => setShowSettings(true),
                closeSettings: () => setShowSettings(false),
                showSettings
            }}
        >
            {children}
        </CookieContext.Provider>
    );
}

export const useCookie = () => {
    const context = useContext(CookieContext);
    if (!context)
        throw new Error('useCookie must be used within CookieProvider');
    return context;
};
