const AUTH_EXPIRED_EVENT = 'restaurant-frontend:auth-expired';

let authExpired = false;

function emitAuthExpiredChange() {
    if (typeof window === 'undefined') {
        return;
    }

    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

export function getIsAuthExpired() {
    return authExpired;
}

export function markAuthExpired() {
    if (authExpired) {
        return false;
    }

    authExpired = true;
    emitAuthExpiredChange();
    return true;
}

export function clearAuthExpired() {
    if (!authExpired) {
        return false;
    }

    authExpired = false;
    emitAuthExpiredChange();
    return true;
}

export function subscribeToAuthExpired(listener: () => void) {
    if (typeof window === 'undefined') {
        return () => undefined;
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    return () => {
        window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
    };
}
