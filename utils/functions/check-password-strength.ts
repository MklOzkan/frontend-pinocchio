export const getPasswordStrength = (
    password: string,
    t?: (key: string) => string
) => {
    if (password.length === 0) {
        return {
            strength: t ? t('passwordStrength.none') : 'none',
            color: 'bg-gray-300',
            width: '0%'
        };
    }

    let score = 0;
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        digits: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)
    };

    // Calculate score based on criteria met
    Object.values(checks).forEach((check) => {
        if (check) score++;
    });

    // Determine strength based on score
    if (score < 3) {
        return {
            strength: t ? t('passwordStrength.weak') : 'weak',
            color: 'bg-red-500',
            width: '25%',
            criteria: checks
        };
    } else if (score < 5) {
        return {
            strength: t ? t('passwordStrength.medium') : 'medium',
            color: 'bg-yellow-500',
            width: '60%',
            criteria: checks
        };
    } else {
        return {
            strength: t ? t('passwordStrength.strong') : 'strong',
            color: 'bg-green-500',
            width: '100%',
            criteria: checks
        };
    }
};
