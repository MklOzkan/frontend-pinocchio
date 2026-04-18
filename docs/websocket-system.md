# Generic WebSocket Notification System

A complete, reusable WebSocket implementation for handling real-time notifications from any backend service. This system is designed to be generic and flexible, supporting any type of notification data.

## 🎯 Features

-   **Generic & Flexible**: Works with any notification type and data structure
-   **TypeScript Support**: Full type safety with generic interfaces
-   **React Hooks**: Easy integration with React components
-   **Auto-reconnection**: Handles connection failures gracefully
-   **Event Management**: Subscribe/unsubscribe to specific events
-   **Toast Notifications**: Built-in UI component for displaying notifications
-   **Connection Status**: Real-time connection monitoring

## 📁 File Structure

```
lib/
├── socket-types.ts      # TypeScript interfaces and types
├── socket.ts           # WebSocket manager class
hooks/
├── useSocket.ts        # React hooks for WebSocket integration
component/ui/
├── NotificationToast.tsx # Toast notification component
examples/
├── websocket-usage-examples.ts # Usage examples
```

## 🚀 Quick Start

### 1. Basic WebSocket Connection

```typescript
import { useSocket } from '@/hooks/useSocket';

function MyComponent() {
    const { connected, emit } = useSocket();

    const sendMessage = () => {
        emit('custom-event', { userId: 123, message: 'Hello Server!' });
    };

    return (
        <div>
            <p>Status: {connected ? 'Connected' : 'Disconnected'}</p>
            <button onClick={sendMessage}>Send Message</button>
        </div>
    );
}
```

### 2. Listen to Specific Events

```typescript
import { useSocketEvent } from '@/hooks/useSocket';

function ReservationComponent() {
    // Listen to reservation updates with typed data
    useSocketEvent<{ reservationId: string; status: string }>(
        'reservation-update',
        (data) => {
            console.log(
                'Reservation updated:',
                data.data.reservationId,
                data.data.status
            );
        }
    );

    return <div>Reservation Component</div>;
}
```

### 3. Generic Notification Handling

```typescript
import { useNotifications } from '@/hooks/useSocket';

function NotificationCenter() {
    const { notifications, clearNotifications } = useNotifications();

    return (
        <div>
            <h3>Notifications ({notifications.length})</h3>
            <button onClick={clearNotifications}>Clear All</button>
            {notifications.map((notification, index) => (
                <div key={index}>
                    <strong>{notification.type}</strong>: {notification.message}
                </div>
            ))}
        </div>
    );
}
```

### 4. Toast Notifications

```typescript
import NotificationToast from '@/component/ui/NotificationToast';

function App() {
    return (
        <div>
            <YourAppContent />
            <NotificationToast autoHide={true} duration={5000} />
        </div>
    );
}
```

## 📋 API Reference

### SocketNotification Interface

```typescript
interface SocketNotification<T = unknown> {
    type: string; // Event type (e.g., 'USER_UPDATE', 'RESERVATION_CONFIRMED')
    message?: string; // Optional human-readable message
    data: T; // Event-specific data (strongly typed)
    timestamp: Date; // When the event occurred
    room?: string; // Optional room/channel identifier
    userId?: string; // Optional user identifier
}
```

### Available Hooks

#### `useSocket()`

Returns WebSocket connection management functions.

```typescript
const { connected, socketId, connect, disconnect, emit } = useSocket();
```

#### `useSocketEvent<T>(eventName, callback)`

Listen to specific socket events with type safety.

```typescript
useSocketEvent<UserData>('user-update', (notification) => {
    // notification.data is typed as UserData
});
```

#### `useNotifications<T>()`

Manage all incoming notifications.

```typescript
const { notifications, latestNotification, clearNotifications, markAsRead } =
    useNotifications<T>();
```

#### `useEventNotifications<T>(eventType)`

Listen to notifications of a specific event type.

```typescript
const { notifications, latestNotification, clearNotifications } =
    useEventNotifications<UserData>('user-update');
```

## 🔧 Backend Integration

### Node.js with Socket.io Example

```javascript
// Server-side event emission
const io = require('socket.io')(server);

// General notification to all clients
io.emit('notification', {
    type: 'GENERAL',
    message: 'System announcement',
    data: { announcement: 'New feature available!' },
    timestamp: new Date()
});

// Event to specific room
io.to('restaurant-staff').emit('reservation-update', {
    type: 'RESERVATION_UPDATE',
    message: 'New reservation received',
    data: {
        reservationId: 'res_123',
        customerName: 'John Doe',
        time: '2024-01-15T19:00:00Z'
    },
    timestamp: new Date()
});

// User-specific notification
io.to(userSocketId).emit('user-update', {
    type: 'PROFILE_UPDATED',
    message: 'Your profile has been updated',
    data: {
        userId: 'user_123',
        updatedFields: ['email', 'phone']
    },
    timestamp: new Date(),
    userId: 'user_123'
});
```

## 🎨 Supported Notification Types

The system supports any notification type, but here are common examples:

-   `RESERVATION_UPDATE` - Reservation status changes
-   `NEW_RESERVATION` - New reservation created
-   `USER_UPDATE` - User profile changes
-   `SYSTEM_ALERT` - System-wide announcements
-   `ERROR` - Error notifications
-   `SUCCESS` - Success confirmations
-   `WARNING` - Warning messages

## 🔐 Environment Configuration

Make sure to set your WebSocket server URL:

```env
# .env.local
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:3001
# or for production
NEXT_PUBLIC_WEBSOCKET_URL=wss://your-backend.com
```

## 🛠️ Customization

### Custom Toast Styles

Modify `NotificationToast.tsx` to match your design system:

```typescript
const getNotificationIcon = (type: string) => {
    switch (type) {
        case 'RESERVATION_UPDATE':
            return '📅';
        case 'USER_UPDATE':
            return '👤';
        case 'ERROR':
            return '❌';
        case 'SUCCESS':
            return '✅';
        // Add your custom types
        default:
            return '📨';
    }
};
```

### Custom Event Handlers

Create specialized hooks for your use cases:

```typescript
export function useReservationEvents() {
    const [reservations, setReservations] = useState([]);

    useSocketEvent<ReservationData>('reservation-update', (data) => {
        setReservations((prev) => updateReservation(prev, data.data));
    });

    return { reservations };
}
```

## 🔍 Troubleshooting

### Connection Issues

1. Check WebSocket URL in environment variables
2. Verify backend server is running
3. Check browser console for connection errors

### Type Errors

1. Ensure notification data matches expected interface
2. Use proper generic types in hooks
3. Check timestamp format (should be Date or ISO string)

### Performance

1. Use `clearNotifications()` to prevent memory leaks
2. Limit notification history (default: 50 items)
3. Unsubscribe from events when components unmount

## 📈 Future Enhancements

-   [ ] Offline support with message queuing
-   [ ] Notification persistence in localStorage
-   [ ] Bulk operations for notifications
-   [ ] Custom notification sound support
-   [ ] Rich media notification support
-   [ ] Notification categories and filtering

## 🤝 Contributing

This is a generic, reusable system. When adding features:

1. Keep interfaces generic and flexible
2. Maintain TypeScript type safety
3. Add comprehensive examples
4. Update documentation

## 📄 License

This WebSocket system is part of your restaurant frontend application.
