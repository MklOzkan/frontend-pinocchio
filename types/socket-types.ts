// lib/socket-types.ts

// Generic notification interface
export interface SocketNotification<T = unknown> {
    type: string;
    message?: string;
    data: T;
    timestamp: Date;
    room?: string;
    userId?: string;
}

// Generic socket events - server to client
export interface ServerToClientEvents {
    notification: (data: SocketNotification) => void;
    message: (data: SocketNotification) => void;
    update: (data: SocketNotification) => void;
    broadcast: (data: SocketNotification) => void;
    [key: string]: (data: SocketNotification) => void;
}

// Generic socket events - client to server
export interface ClientToServerEvents {
    [key: string]: (...args: unknown[]) => void;
}

// Event listener callback type
export type SocketEventCallback<T = unknown> = (
    data: SocketNotification<T>
) => void;
