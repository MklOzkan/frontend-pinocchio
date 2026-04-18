import { rolePermissions, UserRole } from '@/data/routes';

export const isUserAuthorized = (
    userRole: string,
    requestedPageUrl: string
) => {
    const accessibleRoutes = rolePermissions[userRole as UserRole] || [];
    // Use regex.test() to check if the requestedPageUrl matches any patterns
    return accessibleRoutes.some((routePattern) =>
        routePattern.test(requestedPageUrl)
    );
};
