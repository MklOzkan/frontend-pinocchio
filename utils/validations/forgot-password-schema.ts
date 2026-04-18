import * as y from 'yup';

export const createForgotPasswordSchema = (t: (key: string) => string) => {
    return y.object({
        email: y
            .string()
            .email(t('validation.email.invalid'))
            .required(t('validation.email.required'))
    });
};

export type ForgotPasswordSchema = y.InferType<
    ReturnType<typeof createForgotPasswordSchema>
>;
