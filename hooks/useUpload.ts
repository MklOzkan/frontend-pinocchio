import { uploadService } from '@/services/uploadService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileUploadData } from '@/types/upload-types';
import { toast } from 'sonner';

export function useUpload() {
    const queryClient = useQueryClient();

    const getAllFilesQuery = useQuery({
        queryKey: ['uploads'],
        queryFn: uploadService.getAllFiles
    });

    return {
        files: getAllFilesQuery.data || [],
        isLoading: getAllFilesQuery.isLoading,
        error:
            getAllFilesQuery.error
    };
}
