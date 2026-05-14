export interface Advertisement {
    id: number;
    title: string;
    description: string | null;
    image: string | null;
    startDate: string;
    endDate: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
