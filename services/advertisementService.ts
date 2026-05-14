import api from '@/lib/axios';
import { Advertisement } from '@/types/advertisement-types';

export const advertisementService = {
    getActive: async (): Promise<Advertisement[]> => {
        const response = await api.get<Advertisement[]>(
            '/Advertisements/GetActive',
        );
        return response?.data || [];
    },
};
