import * as y from 'yup';

export const createResetPasswordSchema = (t: (key: string) => string) => {
    return y.object({
        password: y
            .string()
            .min(8, t('validation.password.minLength'))
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])/,
                t('validation.password.requirements')
            )
            .required(t('validation.password.required')),
        confirmPassword: y
            .string()
            .oneOf(
                [y.ref('password')],
                t('validation.confirmPassword.mismatch')
            )
            .required(t('validation.confirmPassword.required'))
    });
};

export type ResetPasswordSchema = y.InferType<
    ReturnType<typeof createResetPasswordSchema>
>;
