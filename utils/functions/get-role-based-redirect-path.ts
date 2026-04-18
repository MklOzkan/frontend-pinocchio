function getRoleBasedRedirectPath(role: string, locale: string): string {
    switch (role) {
        case 'CUSTOMER':
            return `/${locale}/`;
        case 'GUEST':
        default:
            return `/${locale}/login`;
    }
}
export default getRoleBasedRedirectPath;