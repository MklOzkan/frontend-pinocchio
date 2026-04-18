'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commentService } from '@/services/commentsService';

export const useComments = () => {
    const queryClient = useQueryClient();

    const createCommentMutation = useMutation({
        mutationFn: commentService.createComment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments'] });
        }
    });

    const deleteCommentMutation = useMutation<
        void,
        Error,
        { commentId: number; token?: string }
    >({
        mutationFn: ({
            commentId,
            token
        }: {
            commentId: number;
            token?: string;
        }) => commentService.deleteComment(commentId, token),
        
    });

    return {
        createComment: createCommentMutation.mutate,
        isCreateCommentLoading: createCommentMutation.isPending,
        isCreateCommentError: createCommentMutation.isError,
        isCreateCommentSuccess: createCommentMutation.isSuccess,
        errorCreateComment: createCommentMutation.error,

        deleteComment: deleteCommentMutation.mutate,
        isDeleteCommentLoading: deleteCommentMutation.isPending,
        isDeleteCommentError: deleteCommentMutation.isError,
        isDeleteCommentSuccess: deleteCommentMutation.isSuccess,
        errorDeleteComment: deleteCommentMutation.error
    };
};
