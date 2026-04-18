import { ValidationError } from 'yup';
import { LoginFormState } from '../../types/auth-types';
import { getTranslations } from 'next-intl/server';


export const response = (
    ok: boolean | undefined, 
    message: string, 
    errors:{
        common?: string;
        [key: string]: string | undefined;
    }
): LoginFormState => ({
    ok,
    message,
    errors
});

export const initialResponse = response(undefined, '', {});

export const convertFormDataToJSON = (formData: FormData) => {
    return Object.fromEntries(formData.entries());
};

export const transformYupErrors = async (errors: ValidationError[], locale: string): Promise<LoginFormState> => {
    const t = await getTranslations({locale});
    const errObject: Record<string, string> = {};
    const commonError: string =
        t('invalidEmailOrPassword');
    errors.forEach((error) => {
        if (error.path) {
            errObject[error.path] = error.message;
        }
    });

    return response(
        false,
        commonError,
        errObject);
};

export const YupValidationError = ValidationError;

interface StringArrayValidation {
    (str: string): boolean;
}

export const isStringArray: StringArrayValidation = (str) => {
    const arr = JSON.parse(str);
    return Array.isArray(arr) && arr.length > 0;
};
