export interface CreateContact {
    subject: string;
    message: string;
    userEmail: string;
    userFirstName?: string;
    userLastName?: string;
    userPhone?: string;
}

export interface ContactResponse {
    success: boolean;
    message: string;
}