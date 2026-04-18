import api from '@/lib/axios';
import { APIError } from '@/types/error-types';
import { AxiosError } from 'axios';
import { Comment, CreateComment, ValidatedToken } from '@/types/comment-types';

export const commentService = {
    createComment: async (commentData: Comment): Promise<Comment> => {
        try {
            const response = await api.post<Comment>(
                '/comments/create',
                commentData
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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

    validateToken: async (token: string | undefined): Promise<ValidatedToken> => {
        try {
            const response = await api.post<ValidatedToken>(`/comments/validate-token`, {
                token
            });
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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

    getAllComments: async (): Promise<Comment[]> => {
        try {
            const response = await api.get<Comment[]>('/comments/getAllComments');
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                // If the server doesn't expose a generic /comments endpoint,
                // treat 404 as "no comments" rather than an error so the
                // frontend doesn't spam the console with 404s for an
                // optional endpoint.
                if (statusCode === 404) {
                    return [];
                }

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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

    fetchUserComments: async (email: string): Promise<Comment[]> => {
        try {
            const response = await api.get<Comment[]>(`/comments/getCommentsByEmail/${email}`);
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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

    deleteComment: async (commentId: number, token: string | undefined): Promise<void> => {
        try {
            await api.delete(`/comments/${commentId}?token=${token}`);
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch products',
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
