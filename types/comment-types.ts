export interface CreateComment {
    id: number
    email: string;
    content: string;
    city: string;
    customerName: string;
    customerLastName: string;
    rating: number;
}

export interface Comment {
    id: number;
    userId: number;
    email: string;
    content: string;
    city: string;
    customerName: string;
    customerLastName: string;
    rating: number;
    isUser: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ValidatedToken {
    valid: boolean;
    payload: {
        email: string;
        customerName: string;
        customerLastName: string;
    };
}
