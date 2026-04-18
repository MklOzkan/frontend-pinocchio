export class APIError extends Error {
    statusCode: number;
    apiMessage: string;
    errorType: string;

    constructor(
        message: string,
        statusCode: number,
        apiMessage: string,
        errorType: string
    ) {
        super(message);
        this.name = 'APIError';
        this.statusCode = statusCode;
        this.apiMessage = apiMessage;
        this.errorType = errorType;
    }
}
