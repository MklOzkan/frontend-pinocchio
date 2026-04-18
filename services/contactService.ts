import api from '@/lib/axios';
import { ContactResponse } from '@/types/contact-type';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';

export const contactService = {
    sendFeedback: async ({formData, locale}: {formData: FormData, locale: string}): Promise<ContactResponse> => {
        try {
            const response = await api.post(
                '/messages-feedback/customer/create',
                formData,
                {
                    params: { locale }
                }
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to send feedback',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    }
};
