import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { GalleryPublicResponse } from '@/types/gallery-types';

export const galleryService = {
    getGalleryImages: async ({
        locale
    }: {
        locale: string;
    }): Promise<GalleryPublicResponse[]> => {
        try {
            const response = await api.get('/gallery', {
                params: { locale }
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        'Failed to fetch gallery images',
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