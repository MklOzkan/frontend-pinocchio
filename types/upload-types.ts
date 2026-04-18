export interface UploadFile {
    id?: number;
    name: string;
    originalName: string;
    uniqueName: string;
    path: string;
    size: number;
    mimeType: string;
    uploadedAt?: Date;
}

export interface UploadResponse {
    message: string;
    file: UploadFile;
}

export interface FileUploadData {
    file: File;
    name: string;
}
