export const publicRoutes = ['/'];

export const authenticationRoutes = ['/login'];

export const apiPrefix = '/api/auth';

export const DEFAULT_REDIRECT_PATH = '/dashboard';

export const protectedRoutes = ['/dashboard'];

export const UNAUTHORIZED_ROUTE = '/unauthorized';

export type UserRole = 'CUSTOMER' | 'GUEST';

export const CUSTOMER = [
    /^\/service\/dashboard\/?$/,
    /^\/login\/?$/,
    /^\/register\/?$/,
    /^\/service\/location\/?$/,
    /^\/service\/comments\/?$/,
    /^\/service\/categories\/[0-9]+$/,
    /^\/service\/dashboard\/shopping-basket\/?$/,
    /^\/service\/dashboard\/user-dashboard\/settings\/?$/,
    /^\/service\/dashboard\/user-dashboard\/profile\/?$/,
    /^\/service\/dashboard\/user-dashboard\/address\/?$/,
    /^\/service\/dashboard\/user-dashboard\/change-password\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/active-reservations\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/completed-reservations\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/completed\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/confirmed\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/pending\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/canceled\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-reservations\/edit\/[0-9]+\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-orders\/active-orders\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-orders\/completed-orders\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-orders\/active-orders\/[0-9]+\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-orders\/completed-orders\/[0-9]+\/?$/,
    /^\/service\/dashboard\/user-dashboard\/my-orders\/?$/,
    /^\/service\/dashboard\/user-dashboard\/messages-feedbacks\/?$/,
    /^\/service\/dashboard\/pay-order\/?$/,
    /^\/service\/dashboard\/my-comments\/?$/,
    /^\/service\/dashboard\/help\/?$/,
    /^\/service\/?$/,
    /^\/orders\/?$/,
    /^\/?$/ // Customer can access home
];

export const GUEST = [
    /^\/login\/?$/,
    /^\/register\/?$/,
    /^\/service\/location\/?$/,
    /^\/service\/categories\/[0-9]+$/,
    /^\/service\/comments\/?$/,
    /^\/service\/comments\/[A-Za-z0-9@._%$§"!&/()=*+\-]+$/,
    /^\/service\/?$/,
    /^\/orders\/?$/,
    /^\/?$/ // Guest can access home and login
];

export const rolePermissions: Record<UserRole, RegExp[]> = {
    CUSTOMER,
    GUEST
};

export const ALL_PATHS: RegExp[] = [...CUSTOMER, ...GUEST];
