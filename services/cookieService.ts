import Cookies from 'js-cookie';
import { CookieConsent, CookiePreferences } from '@/types/cookie-types';

const COOKIE_CONSENT_KEY = 'cookie_consent';
const COOKIE_VERSION = '1.0';
const COOKIE_EXPIRY_DAYS = 365;

export const cookieService = {
    // Varsayılan consent (sadece zorunlu)
    getDefaultConsent(): CookieConsent {
        return {
            necessary: true,
            functional: false,
            analytics: false,
            marketing: false,
            timestamp: Date.now(),
            version: COOKIE_VERSION
        };
    },

    // Mevcut consent'i oku
    getConsent(): CookiePreferences | null {
        const stored = Cookies.get(COOKIE_CONSENT_KEY);
        if (!stored) return null;

        try {
            const parsed = JSON.parse(stored);
            // Eski versiyon kontrolü
            if (parsed.consent?.version !== COOKIE_VERSION) {
                return null;
            }
            return parsed;
        } catch {
            return null;
        }
    },

    // Consent'i kaydet
    setConsent(consent: CookieConsent): void {
        const preferences: CookiePreferences = {
            consent,
            hasInteracted: true
        };

        Cookies.set(COOKIE_CONSENT_KEY, JSON.stringify(preferences), {
            expires: COOKIE_EXPIRY_DAYS,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        });

        // Consent değiştiğinde analytics/marketing scriptlerini yönet
        this.applyConsent(consent);
    },

    // Consent'e göre script'leri aktif et/kapat
    applyConsent(consent: CookieConsent): void {
        // Analytics
        if (consent.analytics) {
            this.enableAnalytics();
        } else {
            this.disableAnalytics();
        }

        // Marketing
        if (consent.marketing) {
            this.enableMarketing();
        } else {
            this.disableMarketing();
        }
    },

    enableAnalytics(): void {
        // Google Analytics örneği
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('consent', 'update', {
                analytics_storage: 'granted'
            });
        }
    },

    disableAnalytics(): void {
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('consent', 'update', {
                analytics_storage: 'denied'
            });
        }
    },

    enableMarketing(): void {
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('consent', 'update', {
                ad_storage: 'granted',
                ad_user_data: 'granted',
                ad_personalization: 'granted'
            });
        }
    },

    disableMarketing(): void {
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('consent', 'update', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied'
            });
        }
    },

    // Tüm çerezleri temizle (kullanıcı talep ederse)
    clearAllCookies(): void {
        Cookies.remove(COOKIE_CONSENT_KEY);
        // Diğer çerezleri de temizle
        if (typeof document !== 'undefined') {
            document.cookie.split(';').forEach((cookie) => {
                const name = cookie.split('=')[0].trim();
                if (name !== COOKIE_CONSENT_KEY) {
                    Cookies.remove(name);
                }
            });
        }
    }
};
