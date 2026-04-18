'use client';

import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ValidatedToken, Comment } from '@/types/comment-types';
import { commentService } from '@/services/commentsService';
import { IoIosStar, IoIosStarOutline } from 'react-icons/io';
import { useComments } from '@/hooks/useComments';
import { toast } from 'sonner';
import CustomToast from '@/component/ui/CustomToast';
import { useRouter } from 'next/navigation';

export default function UserCommentPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    // We only need mutations on this page; don't fetch the global `/comments` list.
    const { deleteComment, isDeleteCommentSuccess } = useComments();
    const recievedToken = searchParams.get('token') || '';

    const {
        data: tokenValidation,
        isLoading,
        isError,
        error,
        isSuccess
    } = useQuery<ValidatedToken, Error>({
        queryKey: ['validateToken', recievedToken],
        queryFn: async () => {
            console.debug('Sending token to validate:', recievedToken);
            const validatedToken = await commentService.validateToken(
                recievedToken
            );
            return validatedToken;
        },
        enabled: !!recievedToken
    });

    // Safe defaults so hooks below always run in the same order.
    const {
        email = '',
        customerName = '',
        customerLastName = ''
    } = tokenValidation?.payload ?? {};

    const { data: fetchUserComments } = useQuery<Comment[], Error>({
        queryKey: ['fetchUserComments', email],
        queryFn: () => commentService.fetchUserComments(email),
        enabled: isSuccess && !!email && !!tokenValidation?.valid
    });

    const handleDeleteComment = async (commentId: number) => {
            try {
                const confirmed = window.confirm(
                    'Are you sure you want to delete this comment?'
                );
                if (!confirmed) return;
    
                deleteComment(
                    { commentId, token: recievedToken },
                    {
                        onSuccess: () => {
                            queryClient.invalidateQueries({ queryKey: ['fetchUserComments', email] });
                        }
                    }
                );
            } catch (error) {
                console.error('Error deleting comment:', error);
            }
        };
    useEffect(() => {
        if (isDeleteCommentSuccess) {
            router.refresh();
        }
    }, [isDeleteCommentSuccess, router]);

    useEffect(() => {
        if (isDeleteCommentSuccess) {
            toast.custom((toastId) => (
                <CustomToast
                    id={toastId}
                    title="Comment Deleted"
                    description="Your comment has been successfully deleted."
                    variant="success"
                />
            ));
        }
    }, [isDeleteCommentSuccess]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-light-brown" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex items-center justify-center min-h-[400px] px-4">
                <div className="text-center p-6 bg-red-50 border border-red-200 rounded-xl max-w-md">
                    <p className="text-red-700 font-medium mb-1">Invalid token</p>
                    <p className="text-red-600 text-sm">{error?.message || 'The provided token is invalid or has expired.'}</p>
                </div>
            </div>
        );
    }

    if (!tokenValidation?.valid) {
        return (
            <div className="flex items-center justify-center min-h-[400px] px-4">
                <div className="text-center p-6 bg-red-50 border border-red-200 rounded-xl max-w-md">
                    <p className="text-red-700 font-medium mb-1">Invalid token</p>
                    <p className="text-red-600 text-sm">The provided token is not valid.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 text-black">
            <div>Comment Page for {email}</div>
            <h3>
                {customerName}, {customerLastName}
            </h3>
            <div>
                <ul className="list-disc pl-5 space-y-4">
                    {fetchUserComments?.map((comment) => (
                        <li
                            key={comment.id}
                            className="text-gray-700 flex justify-between max-w-250 p-4"
                        >
                            <div
                                className="flex items-center gap-1 items-center"
                                aria-hidden
                            >
                                {Array.from({ length: 5 }).map((_, i) =>
                                    i < comment.rating ? (
                                        <IoIosStar
                                            size={30}
                                            key={i}
                                            className="text-[#D3A66D] w-6 h-6"
                                        />
                                    ) : (
                                        <IoIosStarOutline
                                            size={30}
                                            key={i}
                                            className="text-gray-300 w-4 h-4"
                                        />      
                                    )
                                )}
                            </div>
                            <div className="mx-auto flex flex-col gap-4 justify-center">
                                <p>{comment.content}</p>
                                <p className='text-gray-500 mx-auto underline underline-offset-4'>{comment.createdAt.split('T')[0]}</p>
                            </div>
                            <div className="flex gap-5 justify-center">
                                <button className="text-blue-500">Edit</button>
                                <button
                                    onClick={() =>
                                        handleDeleteComment(comment.id)
                                    }
                                    className="text-red-500 border-1 p-1 rounded-md hover:bg-red-500 hover:text-white"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
