import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { apiPrefix, authenticationRoutes } from '@/data/routes';
import { isSessionValid } from '@/utils/functions/is-token-valid';
import { isUserAuthorized } from '@/utils/functions/is-user-authorized';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';
import getRoleBasedRedirectPath from '@/utils/functions/get-role-based-redirect-path';
import { isRouteExist } from './utils/functions/is-route-exist';

const intlMiddleware = createMiddleware(routing);
const secret = process.env.NEXTAUTH_SECRET;
const LANGUAGE_STORAGE_KEY = 'preferred-language';

// Helper function to handle locale preference redirect
function handleLocaleRedirect(
    req: NextRequest,
    reqUrl: URL,
    currentLocale: string,
    pathWithoutLocale: string
): NextResponse | null {
    const preferredLocale = req.cookies.get(LANGUAGE_STORAGE_KEY)?.value;

    // If user has a preferred locale and it's different from current URL locale, redirect
    if (
        preferredLocale &&
        routing.locales.includes(
            preferredLocale as (typeof routing.locales)[number]
        ) &&
        preferredLocale !== currentLocale
    ) {
        const newPathname = `/${preferredLocale}${
            pathWithoutLocale === '/' ? '' : pathWithoutLocale
        }`;
        const response = NextResponse.redirect(new URL(newPathname, reqUrl));

        // Preserve the preferred locale cookie in the response
        response.cookies.set(LANGUAGE_STORAGE_KEY, preferredLocale, {
            path: '/',
            maxAge: 60 * 60 * 24 * 365, // 1 year
            sameSite: 'lax'
        });

        return response;
    }

    return null;
}

export async function middleware(req: NextRequest) {
    const reqUrl = new URL(req.url);
    const pathname = reqUrl.pathname;

    // Handle API routes first
    if (pathname.startsWith(apiPrefix)) {
        return NextResponse.next();
    }

    // Extract locale and path FIRST
    const segments = pathname.split('/').filter(Boolean); // Remove empty strings
    const locale = segments[0] || routing.defaultLocale;
    const pathWithoutLocale =
        segments.length > 1 ? '/' + segments.slice(1).join('/') : '/';

    // Apply i18n middleware
    const intlResponse = intlMiddleware(req);
    if (intlResponse && intlResponse.status !== 200) {
        return intlResponse;
    }

    // Check if the route is valid for the user's role
    const isValidRoute = isRouteExist(pathWithoutLocale);
    if (!isValidRoute) {
        return NextResponse.next();
    }

    // Validate locale
    const currentLocale = routing.locales.includes(
        locale as (typeof routing.locales)[number]
    )
        ? locale
        : routing.defaultLocale;

    // Get authentication token
    const token = await getToken({ req, secret });

    const hasRefreshError = token?.error === 'RefreshAccessTokenError';
    const isLoggedIn = !!token?.accessToken && !hasRefreshError;
    const hasRefreshToken = !!token?.refreshToken && !hasRefreshError;
    const isValidToken =
        token && !hasRefreshError
            ? isSessionValid(token) || hasRefreshToken
            : false;
    const isUserNew = token?.user?.isUserNew || false;
    const userRole = token?.user?.role || 'GUEST';

    if (isUserNew) {
        return NextResponse.redirect(
            new URL(`/${currentLocale}/complete-register`, reqUrl)
        );
    }

    // Route checks
    const isLoginPage = authenticationRoutes.includes(pathWithoutLocale);
    const isDashboard = pathWithoutLocale.startsWith('/service/dashboard');
    const isRegisterPage = pathWithoutLocale.startsWith('/register');

    // If refresh token failed, force redirect to login
    if (hasRefreshError && isDashboard) {
        const response = NextResponse.redirect(
            new URL(`/${currentLocale}/login`, reqUrl)
        );
        response.cookies.delete('next-auth.session-token');
        response.cookies.delete('__Secure-next-auth.session-token');
        return response;
    }

    // MAIN LOGIC
    if (isLoggedIn && isValidToken) {
        // Handle login page when already logged in
        if (isLoginPage) {
            const redirectPath = getRoleBasedRedirectPath(
                userRole,
                currentLocale
            );
            return NextResponse.redirect(new URL(redirectPath, reqUrl));
        }

        if (isRegisterPage) {
            const redirectPath = getRoleBasedRedirectPath(
                userRole,
                currentLocale
            );
            return NextResponse.redirect(new URL(redirectPath, reqUrl));
        }

        // Handle role-based dashboard access
        if (isDashboard) {
            // Check authorization for the correct dashboard
            const authorized = isUserAuthorized(userRole, pathWithoutLocale);
            if (!authorized) {
                return NextResponse.redirect(
                    new URL(`/${currentLocale}/unauthorized`, reqUrl)
                );
            }

            // Check locale preference before allowing access
            const localeRedirect = handleLocaleRedirect(
                req,
                reqUrl,
                locale,
                pathWithoutLocale
            );
            if (localeRedirect) return localeRedirect;

            return NextResponse.next();
        }

        // Check locale preference before allowing access to public pages
        const localeRedirect = handleLocaleRedirect(
            req,
            reqUrl,
            locale,
            pathWithoutLocale
        );
        if (localeRedirect) return localeRedirect;

        // Allow access to public pages
        return NextResponse.next();
    }
    // User not logged in or invalid token
    else {
        // Redirect to login if trying to access protected pages
        if (isDashboard) {
            // First check locale preference, then redirect to login with correct locale
            const localeRedirect = handleLocaleRedirect(
                req,
                reqUrl,
                locale,
                pathWithoutLocale
            );
            if (localeRedirect) return localeRedirect;

            // Now redirect to login with the current (or corrected) locale
            return NextResponse.redirect(new URL(`/${locale}/login`, reqUrl));
        }

        // Check locale preference before allowing access to public pages
        const localeRedirect = handleLocaleRedirect(
            req,
            reqUrl,
            locale,
            pathWithoutLocale
        );
        if (localeRedirect) return localeRedirect;

        // Allow access to public pages and login page
        return NextResponse.next();
    }
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|opengraph-image.png|robots.txt|sitemap.xml).*)',
        '/'
    ]
};
