import * as y from 'yup';

export const createChangePasswordSchema = (t: (key: string) => string) => {
    return y.object({
        newPassword: y
            .string()
            .min(8, t('validation.newPassword.minLength'))
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/,
                t('validation.newPassword.requirements')
            )
            .required(t('validation.newPassword.required')),
        confirmPassword: y
            .string()
            .oneOf(
                [y.ref('newPassword')],
                t('validation.confirmNewPassword.mismatch')
            )
            .required(t('validation.confirmNewPassword.required'))
    });
};

export const createChangePasswordIfHasPasswordSchema = (t: (key: string) => string) => {
    return y.object({
        currentPassword: y
            .string()
            .required(t('validation.currentPassword.required')),
        newPassword: y
            .string()
            .min(8, t('validation.newPassword.minLength'))
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/,
                t('validation.newPassword.requirements')
            )
            .required(t('validation.newPassword.required')),
        confirmPassword: y
            .string()
            .oneOf(
                [y.ref('newPassword')],
                t('validation.confirmNewPassword.mismatch')
            )
            .required(t('validation.confirmNewPassword.required'))
    });
};

export type ChangePasswordSchema = y.InferType<
    ReturnType<typeof createChangePasswordSchema>
    
>;
