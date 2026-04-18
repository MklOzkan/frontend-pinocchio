export interface GalleryPublicResponse {
    id: number;
    imageUrl: string;
    title?: string;
    description: string | null;
    locale: string;
    createdAt: Date;
}
