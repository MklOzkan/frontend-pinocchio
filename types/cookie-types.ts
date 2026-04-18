export type CookieCategory =
    | 'necessary'
    | 'functional'
    | 'analytics'
    | 'marketing';

export interface CookieConsent {
    necessary: boolean; // Her zaman true (zorunlu)
    functional: boolean; // Kullanıcı tercihleri, dil vb.
    analytics: boolean; // Google Analytics, heatmaps
    marketing: boolean; // Reklamlar, tracking
    timestamp: number;
    version: string; // Çerez politikası versiyonu
}

export interface CookiePreferences {
    consent: CookieConsent;
    hasInteracted: boolean; // Kullanıcı banner'ı gördü mü?
}

// Google Consent Mode v2 types
declare global {
    interface Window {
        gtag?: (
            command: string,
            action: string,
            params: Record<string, string>
        ) => void;
    }
}
