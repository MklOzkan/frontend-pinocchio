export interface MessagesFeedback {
    id: number;
    subject: string;
    message: string;
    userEmail: string;
    userFirstName?: string;
    userLastName?: string;
    userPhone?: string;
    conversationToken: string | null;
    preferredLanguage: string;
    isReadByAdmin: boolean;
    isReadByCustomer: boolean;
    isDeletedByCustomer: boolean;
    isDeletedByAdmin: boolean;
    createdAt: string;
    updatedAt: string;
    isUserRegistered: boolean;
    replies: MessageReply[];
}

export interface MessageReply {
    id: number;
    message: string;
    senderType: 'admin' | 'customer';
    senderEmail: string;
    isReadByAdmin: boolean;
    isReadByCustomer: boolean;
    isEdited: boolean;
    editedAt?: string;
    createdAt: string;
}

export interface CreateReplyDto {
    message: string;
}

export interface UpdateReplyDto {
    message: string;
}

export interface FeedbackResponse {
    message: string;
    data: MessagesFeedback;
}

export interface ReplyResponse {
    message: string;
    data: MessageReply;
}
