import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import {
    UploadFile,
    UploadResponse,
} from '@/types/upload-types';
import { AxiosError } from 'axios';
import { swError } from '@/utils/swal';

export const uploadService = {
    getAllFiles: async (): Promise<UploadFile[]> => {
        try {
            const response = await api.get('/upload-pdf/getAll');
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch files',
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
    },

    downloadFile: async (name: string): Promise<void> => {
        try {
            const { getSession } = await import('next-auth/react');
            const session = await getSession();
            const token = session?.accessToken;

            const headers: Record<string, string> = {
                Accept: 'application/pdf, application/octet-stream'
            };
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/upload-pdf/download/${name}`,
                {
                    method: 'GET',
                    mode: 'cors',
                    credentials: 'include',
                    headers
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Get the blob from the response
            const blob = await response.blob();

            // Try to get the filename from the Content-Disposition header
            const contentDisposition = response.headers.get(
                'Content-Disposition'
            );
            let filename = `${name}.pdf`;

            if (contentDisposition) {
                const filenameMatch =
                    contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Create a download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();

            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            swError('Download Failed', 'Failed to download file. Please try again.');
        }
    },

    getFileUrl: (name: string): string => {
        return `${process.env.NEXT_PUBLIC_API_URL}/upload-pdf/${name}`;
    }
};
