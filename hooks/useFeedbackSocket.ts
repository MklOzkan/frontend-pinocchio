'use client';

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppAuth } from '@/hooks/useAppAuth';

interface UseFeedbackSocketOptions {
    onAdminReply?: (data: { feedbackId: number }) => void;
    onNewFeedback?: (data: unknown) => void;
    token?: string | null; // for guest users
}

export const useFeedbackSocket = (options: UseFeedbackSocketOptions = {}) => {
    const { onAdminReply, onNewFeedback, token } = options;
    const { isAuthenticated, user } = useAppAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const customerEmail = isAuthenticated ? user?.email : undefined;

    useEffect(() => {
        // Connect to the feedback namespace
        const socketInstance = io(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/feedbacks`,
            {
                transports: ['websocket', 'polling'],
                autoConnect: true
            }
        );

        socketInstance.on('connect', () => {
            setIsConnected(true);
            console.log('Feedback socket connected');

            // Join customer room if authenticated
            if (customerEmail) {
                socketInstance.emit('joinCustomerRoom', customerEmail);
            }
        });

        socketInstance.on('disconnect', () => {
            setIsConnected(false);
            console.log('Feedback socket disconnected');
        });

        // Listen for admin replies to registered customers
        socketInstance.on('adminReply', (data) => {
            console.log('Received admin reply:', data);
            if (onAdminReply && data?.data?.feedback?.id) {
                onAdminReply({ feedbackId: data.data.feedback.id });
            }
        });

        // Listen for new feedbacks (admin only)
        socketInstance.on('newFeedback', (data) => {
            console.log('Received new feedback:', data);
            if (onNewFeedback) {
                onNewFeedback(data);
            }
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, [customerEmail, token]);

    // Update callbacks when they change
    useEffect(() => {
        if (!socket) return;

        const handleAdminReply = (data: {
            data: { feedback: { id: number } };
        }) => {
            if (onAdminReply && data?.data?.feedback?.id) {
                onAdminReply({ feedbackId: data.data.feedback.id });
            }
        };

        socket.off('adminReply');
        socket.on('adminReply', handleAdminReply);

        return () => {
            socket.off('adminReply', handleAdminReply);
        };
    }, [socket, onAdminReply]);

    // Join customer room manually
    const joinCustomerRoom = useCallback(
        (email: string) => {
            if (socket && isConnected) {
                socket.emit('joinCustomerRoom', email);
            }
        },
        [socket, isConnected]
    );

    return {
        socket,
        isConnected,
        joinCustomerRoom
    };
};
