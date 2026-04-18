import * as Yup from 'yup';

// Helper regex patterns for validation
const NAME_PATTERN = /^[a-zA-ZÀ-ÿğüşıöçĞÜŞİÖÇ\s'-]+$/;
const PHONE_PATTERN = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;

// Create contact form validation schema with translations
export const createContactSchema = (t: (key: string) => string) => {
    return Yup.object().shape({
        userEmail: Yup.string()
            .required(t('validation.userEmail.required'))
            .email(t('validation.userEmail.invalid')),

        subject: Yup.string()
            .required(t('validation.subject.required'))
            .min(10, t('validation.subject.invalidLength')),

        message: Yup.string()
            .required(t('validation.message.required'))
            .min(50, t('validation.message.invalidLength')),

        // Optional fields with smart validation
        userFirstName: Yup.string()
            .nullable()
            .transform((value) => (value === '' ? null : value))
            .test('valid-name', t('validation.userFirstName.invalid'), (value) => {
                if (!value) return true; // Allow empty
                return NAME_PATTERN.test(value) && value.length >= 2;
            }),

        userLastName: Yup.string()
            .nullable()
            .transform((value) => (value === '' ? null : value))
            .test('valid-name', t('validation.userLastName.invalid'), (value) => {
                if (!value) return true; // Allow empty
                return NAME_PATTERN.test(value) && value.length >= 2;
            }),

        userPhone: Yup.string()
            .nullable()
            .transform((value) => (value === '' ? null : value))
            .test('valid-phone', t('validation.userPhone.invalid'), (value) => {
                if (!value) return true; // Allow empty
                // Must be at least 6 digits and match phone pattern
                const digitsOnly = value.replace(/\D/g, '');
                return PHONE_PATTERN.test(value) && digitsOnly.length >= 6;
            })
    });
};

// Type for contact form values
export interface ContactFormValues {
    userEmail: string;
    subject: string;
    message: string;
    userFirstName?: string | null;
    userLastName?: string | null;
    userPhone?: string | null;
}

// Initial form values
export const contactInitialValues: ContactFormValues = {
    userEmail: '',
    subject: '',
    message: '',
    userFirstName: '',
    userLastName: '',
    userPhone: ''
};
