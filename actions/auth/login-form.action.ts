'use server';
 
import { transformYupErrors, YupValidationError} from '@/utils/functions/form-validation';
import { loginSchema } from '@/utils/validations/login-schema';
  
interface LoginFormState {
    errors?: {
        common?: string;
    };
    ok?: boolean;
    message?: string;
}


interface ConvertedData {
    email: string;
    password: string;
    locale?: string; 
}

export const loginFormAction = async (
    state: LoginFormState | null | undefined,
    convertedData: ConvertedData
): Promise<LoginFormState | undefined> => {

    try {
        if (!convertedData || !convertedData.email || !convertedData.password) {
            return {
                errors: { 
                    common: 'Email and password are required.'
                }
            }
        }
        loginSchema.validateSync(convertedData, {
            abortEarly: false
        });
        return { errors: {} };
    } catch (error) {
        if( error instanceof YupValidationError) {
            return transformYupErrors(error.inner, convertedData.locale || 'en');
        }
        return { errors: { common: 'An unexpected error occurred.' } };
    }
};
