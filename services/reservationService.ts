import api from '@/lib/axios';
import { AxiosError } from 'axios';
import {
    Reservation,
    ReservationRequest,
    ReservationResponse,
    ReservationStatus,
    TimeSlot
} from '@/types/reservation-types';
import { APIError } from '@/types/error-types';

// Update reservation için DTO
export interface UpdateReservationRequest {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    partySize?: number;
    reservationDate?: string;
    reservationTime?: string;
    specialRequests?: string;
}

// Reservations filter params
export interface GetReservationsParams {
    status?: ReservationStatus;
}

export const reservationService = {
    /**
     * Create a new reservation
     * POST /reservation
     */
    createReservation: async ({
        reservationData,
        locale
    }: {
        reservationData: ReservationRequest;
        locale: string;
    }): Promise<ReservationResponse> => {
        try {
            // Send preferredLanguage in BOTH the request body and as a query
            // param. The body field is the source of truth (guest flow has no
            // session token); the query param is kept for backward compat.
            const response = await api.post<{
                message: string;
                data: ReservationResponse;
            }>(
                `/reservation`,
                { ...reservationData, preferredLanguage: locale },
                { params: { locale } }
            );

            return response.data.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Reservation failed',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred during reservation',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Get available time slots for a specific date
     * GET /reservations/available-times?date=xxx
     */
    getAvailableTimeSlots: async (date: string): Promise<TimeSlot[]> => {
        try {
            const response = await api.get(
                `/reservations/available-times?date=${date}`
            );

            if (response.status !== 200) {
                throw new APIError(
                    response.data.message || 'Failed to fetch available times',
                    response.status,
                    response.data.message,
                    response.data.error
                );
            }

            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch available times',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while fetching available times',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Get all reservations for a user (with optional status filter)
     * GET /reservation/my-reservations/:userId?status=xxx
     */
    getReservations: async (
        userId: number,
        params?: GetReservationsParams
    ): Promise<Reservation[]> => {
        try {
            const response = await api.get<Reservation[]>(
                `/reservation/my-reservations/${userId}`,
                {
                    params: params?.status
                        ? { status: params.status }
                        : undefined
                }
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch reservations',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while fetching reservations',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Get a single reservation by ID
     * GET /reservation/my-reservations/:userId/:reservationId
     */
    getReservation: async (
        userId: number,
        reservationId: number
    ): Promise<Reservation> => {
        try {
            const response = await api.get<Reservation>(
                `/reservation/my-reservations/${userId}/${reservationId}`
            );
            return response.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to fetch reservation',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while fetching reservation',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Update own reservation (only pending or confirmed)
     * PATCH /reservation/my-reservations/:userId/:reservationId
     */
    updateReservation: async ({
        userId,
        reservationId,
        updateData,
        locale
    }: {
        userId: number;
        reservationId: number;
        updateData: UpdateReservationRequest;
        locale: string;
    }): Promise<Reservation> => {
        try {
            const response = await api.patch<{
                message: string;
                data: Reservation;
            }>(
                `/reservation/my-reservations/${userId}/${reservationId}`,
                updateData,
                {
                    params: { locale }
                }
            );
            return response.data.data;
        } catch (error) {
            if (error instanceof AxiosError) {
                const apiErrorData = error.response?.data;
                const statusCode = error.response?.status || 500;

                throw new APIError(
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to update reservation',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while updating reservation',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    },

    /**
     * Cancel own reservation
     * DELETE /reservation/my-reservations/:userId/:reservationId
     */
    cancelReservation: async ({
        userId,
        reservationId,
        locale
    }: {
        userId: number;
        reservationId: number;
        locale: string;
    }): Promise<{ message: string }> => {
        try {
            const response = await api.delete<{ message: string }>(
                `/reservation/my-reservations/${userId}/${reservationId}`,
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
                    apiErrorData?.message ||
                        error.message ||
                        'Failed to cancel reservation',
                    statusCode,
                    apiErrorData?.message || 'Unknown error',
                    apiErrorData?.error || 'Unknown'
                );
            }

            if (error instanceof APIError) {
                throw error;
            }

            throw new APIError(
                'Unexpected error occurred while cancelling reservation',
                500,
                'Unexpected error occurred',
                'Unknown'
            );
        }
    }
};
