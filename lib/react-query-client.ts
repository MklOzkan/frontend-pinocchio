import { QueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

interface QueryError extends Error {
    response?: {
        status: number;
        data?: unknown;
    };
}

export function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // IMPORTANT: staleTime: Infinity means data is NEVER considered stale automatically
                // Data will only be refetched when WebSocket 'menu-updated' event triggers cache invalidation
                // This prevents unnecessary API calls on page refresh/mount
                staleTime: Infinity,
                // Time before inactive data is garbage collected (30 minutes)
                gcTime: 30 * 60 * 1000,
                // Retry failed requests
                retry: (failureCount, error: QueryError) => {
                    // Don't retry on 4xx errors (client errors)
                    if (
                        error?.response?.status &&
                        error.response.status >= 400 &&
                        error.response.status < 500
                    ) {
                        return false;
                    }
                    // Retry up to 2 times for other errors
                    return failureCount < 2;
                },
                // Don't refetch on window focus - WebSocket handles updates
                refetchOnWindowFocus: false,
                // Don't refetch on reconnect - WebSocket handles updates
                refetchOnReconnect: false,
                // Don't refetch on mount if data exists - WebSocket handles updates
                refetchOnMount: false
            },
            mutations: {
                // Don't retry mutations to prevent double submissions
                retry: false,
                // Network mode
                networkMode: 'online'
            }
        }
    });
}

// Global error handler
export function handleQueryError(error: QueryError | AxiosError | Error) {
    console.error('Query Error:', error);

    // You can add global error handling here
    // For example, show toast notifications

    // Check if it's an axios error with response
    if ('response' in error && error.response) {
        if (error.response.status === 401) {
            // Handle unauthorized
            console.log('Unauthorized access');
        } else if (error.response.status >= 500) {
            // Handle server errors
            console.log('Server error occurred');
        }
    } else {
        // Handle network or other errors
        console.log('Network or unknown error occurred');
    }
}
