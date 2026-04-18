import * as y from 'yup';

export const createContactFormSchema = (t: (key: string) => string) => {
    return y.object({
        userEmail: y
            .string()
            .email(t('validation.userEmail.invalid'))
            .required(t('validation.userEmail.required')),
        subject: y
            .string()
            .min(10, t('validation.subject.invalidLength'))
            .required(t('validation.subject.required')),
        message: y
            .string()
            .min(50, t('validation.message.invalidLength'))
            .required(t('validation.message.required'))
    });
};
