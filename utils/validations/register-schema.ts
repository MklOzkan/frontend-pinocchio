import * as y from 'yup';

export const createRegisterSchema = (t: (key: string) => string) => {
    return y.object({
        gender: y.string().required(t('validation.gender.required')),
        firstName: y.string().required(t('validation.firstName.required')),
        lastName: y.string().required(t('validation.lastName.required')),
        phone: y.string().matches(/^\d{10}$/, t('validation.phone.format')),
        email: y
            .string()
            .email(t('validation.email.invalid'))
            .required(t('validation.email.required')),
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
            .required(t('validation.confirmPassword.required')),
        agreement: y.boolean().oneOf([true], t('validation.agreement.required'))
    });
};
