import api from '@/lib/axios';
import { AxiosError } from 'axios';
import {
    MessagesFeedback,
    MessageReply,
    CreateReplyDto,
    UpdateReplyDto,
    ReplyResponse
} from '@/types/feedback-types';
import { APIError } from '@/types/error-types';

export const feedbackService = {
    // =====================================================
    // REGISTERED CUSTOMER ENDPOINTS
    // =====================================================

    /**
     * Get all feedbacks for the logged-in customer
     * GET /messages-feedback/customer/my-messages
     */
    getMyMessages: async (): Promise<MessagesFeedback[]> => {
        try {
            const response = await api.get<MessagesFeedback[]>(
                '/messages-feedback/customer/my-messages'
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch messages',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while fetching messages',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Get single feedback by ID for registered customer
     * GET /messages-feedback/customer/:id
     */
    getMessageById: async (id: number): Promise<MessagesFeedback> => {
        try {
            const response = await api.get<MessagesFeedback>(
                `/messages-feedback/customer/${id}`
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch message',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while fetching message',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Customer replies to their feedback
     * POST /messages-feedback/customer/reply/:id
     */
    customerReply: async (
        feedbackId: number,
        dto: CreateReplyDto
    ): Promise<ReplyResponse> => {
        try {
            const response = await api.post<ReplyResponse>(
                `/messages-feedback/customer/reply/${feedbackId}`,
                dto
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to send reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while sending reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Customer edits their reply
     * PUT /messages-feedback/customer/reply/:replyId/edit
     */
    customerEditReply: async (
        replyId: number,
        dto: UpdateReplyDto
    ): Promise<ReplyResponse> => {
        try {
            const response = await api.put<ReplyResponse>(
                `/messages-feedback/customer/reply/${replyId}/edit`,
                dto
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to edit reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while editing reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Customer deletes their reply
     * DELETE /messages-feedback/customer/reply/:replyId
     */
    customerDeleteReply: async (replyId: number): Promise<{ message: string }> => {
        try {
            const response = await api.delete<{ message: string }>(
                `/messages-feedback/customer/reply/${replyId}`
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to delete reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while deleting reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    // =====================================================
    // UNREGISTERED CUSTOMER ENDPOINTS (TOKEN-BASED)
    // =====================================================

    /**
     * Get feedback by conversation token (unregistered users)
     * GET /messages-feedback/unregistered/:token
     */
    getMessageByToken: async (token: string): Promise<MessagesFeedback> => {
        try {
            const response = await api.get<MessagesFeedback>(
                `/messages-feedback/unregistered/${token}`
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to fetch message',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while fetching message',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Unregistered customer replies via token
     * POST /messages-feedback/unregistered/:token/reply
     */
    guestReply: async (
        token: string,
        dto: CreateReplyDto
    ): Promise<ReplyResponse> => {
        try {
            const response = await api.post<ReplyResponse>(
                `/messages-feedback/unregistered/${token}/reply`,
                dto
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to send reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while sending reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Unregistered customer edits their reply via token
     * PUT /messages-feedback/unregistered/:token/reply/:replyId/edit
     */
    guestEditReply: async (
        token: string,
        replyId: number,
        dto: UpdateReplyDto
    ): Promise<ReplyResponse> => {
        try {
            const response = await api.put<ReplyResponse>(
                `/messages-feedback/unregistered/${token}/reply/${replyId}/edit`,
                dto
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to edit reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while editing reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Unregistered customer deletes their reply via token
     * DELETE /messages-feedback/unregistered/:token/reply/:replyId
     */
    guestDeleteReply: async (
        token: string,
        replyId: number
    ): Promise<{ message: string }> => {
        try {
            const response = await api.delete<{ message: string }>(
                `/messages-feedback/unregistered/${token}/reply/${replyId}`
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message || 'Failed to delete reply',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            throw new APIError(
                'Unexpected error occurred while deleting reply',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    }
};
