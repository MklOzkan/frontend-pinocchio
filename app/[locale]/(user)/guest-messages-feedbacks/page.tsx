'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { de, enUS, it, Locale as DateFnsLocale } from 'date-fns/locale';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import {
    HiOutlineChat,
    HiOutlinePaperAirplane,
    HiOutlineDotsVertical,
    HiOutlinePencil,
    HiOutlineTrash,
    HiOutlineUser,
    HiOutlineExclamationCircle,
    HiOutlineLockClosed,
    HiOutlineMailOpen
} from 'react-icons/hi';
import { feedbackService } from '@/services/feedbackService';
import { MessagesFeedback } from '@/types/feedback-types';
import { useSocket } from '@/hooks/useSocket';

export default function GuestMessagesPage() {
    const t = useTranslations('guestMessagesPage');
    const locale = useLocale();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const queryClient = useQueryClient();
    const { socket, isConnected } = useSocket();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [replyMessage, setReplyMessage] = useState('');
    const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
    const [editMessage, setEditMessage] = useState('');
    const [showMenuId, setShowMenuId] = useState<number | null>(null);

    const dateLocales: Record<string, DateFnsLocale> = {
        de: de,
        en: enUS,
        it: it
    };

    // Fetch feedback by token
    const {
        data: feedback,
        isLoading,
        isError,
        refetch
    } = useQuery<MessagesFeedback>({
        queryKey: ['guestFeedback', token],
        queryFn: () => feedbackService.getMessageByToken(token!),
        enabled: !!token,
        retry: false
    });

    // Reply mutation
    const replyMutation = useMutation({
        mutationFn: (message: string) =>
            feedbackService.guestReply(token!, { message }),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['guestFeedback', token]
            });
            setReplyMessage('');
            toast.success(t('toast.replySent'));
        },
        onError: () => {
            toast.error(t('toast.sendError'));
        }
    });

    // Edit reply mutation
    const editMutation = useMutation({
        mutationFn: ({
            replyId,
            message
        }: {
            replyId: number;
            message: string;
        }) => feedbackService.guestEditReply(token!, replyId, { message }),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['guestFeedback', token]
            });
            setEditingReplyId(null);
            setEditMessage('');
            toast.success(t('toast.replyEdited'));
        },
        onError: () => {
            toast.error(t('toast.editError'));
        }
    });

    // Delete reply mutation
    const deleteMutation = useMutation({
        mutationFn: (replyId: number) =>
            feedbackService.guestDeleteReply(token!, replyId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['guestFeedback', token]
            });
            toast.success(t('toast.replyDeleted'));
        },
        onError: () => {
            toast.error(t('toast.deleteError'));
        }
    });

    // WebSocket for real-time updates
    useEffect(() => {
        if (socket && isConnected && token) {
            const handleAdminReply = (data: { token: string }) => {
                if (data.token === token) {
                    refetch();
                    toast.info(t('toast.newAdminReply'));
                }
            };

            socket.on('admin-reply-guest', handleAdminReply);

            return () => {
                socket.off('admin-reply-guest', handleAdminReply);
            };
        }
    }, [socket, isConnected, token, refetch, t]);

    // Scroll to bottom when new message arrives
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [feedback?.replies]);

    const handleSendReply = async () => {
        if (!replyMessage.trim() || !token) return;

        const result = await Swal.fire({
            title: t('confirmSend'),
            html: `<div class="text-left p-4 bg-gray-50 rounded-lg mt-3">
                <p class="text-sm text-gray-700 whitespace-pre-wrap">${replyMessage}</p>
            </div>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: t('send'),
            cancelButtonText: t('cancel'),
            confirmButtonColor: '#7b2d26'
        });

        if (result.isConfirmed) {
            replyMutation.mutate(replyMessage);
        }
    };

    const handleEditReply = (replyId: number, currentMessage: string) => {
        setEditingReplyId(replyId);
        setEditMessage(currentMessage);
        setShowMenuId(null);
    };

    const handleSaveEdit = () => {
        if (!editMessage.trim() || editingReplyId === null) return;
        editMutation.mutate({ replyId: editingReplyId, message: editMessage });
    };

    const handleDeleteReply = async (replyId: number) => {
        setShowMenuId(null);
        const result = await Swal.fire({
            title: t('confirmDeleteReply'),
            text: t('confirmDeleteReplyDesc'),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: t('delete'),
            cancelButtonText: t('cancel'),
            confirmButtonColor: '#dc2626'
        });

        if (result.isConfirmed) {
            deleteMutation.mutate(replyId);
        }
    };

    // No token provided
    if (!token) {
        return (
            <main className="min-h-screen py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center"
                    >
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <HiOutlineLockClosed className="text-4xl text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-3">
                            {t('noToken')}
                        </h1>
                        <p className="text-gray-500">{t('noTokenDesc')}</p>
                    </motion.div>
                </div>
            </main>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <main className="min-h-screen py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="flex items-center justify-center min-h-[400px]">
                        <div className="text-center">
                            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-burnt-umber"></div>
                            <p className="mt-4 text-gray-600">{t('loading')}</p>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // Error state (invalid token)
    if (isError) {
        return (
            <main className="min-h-screen py-12 px-4">
                <div className="max-w-2xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center"
                    >
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <HiOutlineExclamationCircle className="text-4xl text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-3">
                            {t('invalidToken')}
                        </h1>
                        <p className="text-gray-500">{t('invalidTokenDesc')}</p>
                    </motion.div>
                </div>
            </main>
        );
    }

    if (!feedback) return null;

    const customerEmail = feedback.userEmail;

    // Combine initial message with replies
    const allMessages = [
        {
            id: feedback.id,
            message: feedback.message,
            senderType: 'customer' as const,
            senderEmail: feedback.userEmail,
            createdAt: feedback.createdAt,
            isEdited: false,
            isInitial: true
        },
        ...(feedback.replies || []).map((r) => ({ ...r, isInitial: false }))
    ].sort(
        (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return (
        <main className="min-h-screen py-8 px-4 bg-gray-50">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 bg-light-brown rounded-2xl flex items-center justify-center shadow-lg">
                            <HiOutlineMailOpen className="text-white text-2xl" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {t('title')}
                            </h1>
                            <p className="text-sm text-gray-500">
                                {t('subtitle')}
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Chat container */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
                >
                    {/* Subject header */}
                    <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-burnt-umber to-burnt-umber/80">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <HiOutlineChat className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="font-semibold text-white truncate">
                                    {feedback.subject}
                                </h2>
                                <p className="text-xs text-white/70">
                                    {format(
                                        new Date(feedback.createdAt),
                                        'dd.MM.yyyy HH:mm',
                                        {
                                            locale: dateLocales[locale] || de
                                        }
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Chat messages */}
                    <div className="h-[450px] overflow-y-auto p-5 space-y-4 bg-gray-50/30">
                        <AnimatePresence>
                            {allMessages.map((msg, index) => {
                                const isCustomer =
                                    msg.senderType === 'customer';
                                const isOwnMessage =
                                    isCustomer &&
                                    msg.senderEmail === customerEmail;
                                const isEditing = editingReplyId === msg.id;
                                const isInitialMessage =
                                    'isInitial' in msg && msg.isInitial;

                                return (
                                    <motion.div
                                        key={`${msg.id}-${index}`}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                                    >
                                        {/* Admin avatar */}
                                        {!isCustomer && (
                                            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-2 flex-shrink-0 self-end mb-1">
                                                <HiOutlineUser className="text-gray-500 text-sm" />
                                            </div>
                                        )}

                                        <div className={`max-w-[75%]`}>
                                            <div
                                                className={`rounded-2xl px-4 py-3 shadow-sm ${
                                                    isCustomer
                                                        ? 'bg-light-brown text-white rounded-br-md'
                                                        : 'bg-white text-gray-900 border border-gray-100 rounded-bl-md'
                                                }`}
                                            >
                                                {isEditing ? (
                                                    <div className="space-y-3">
                                                        <textarea
                                                            value={editMessage}
                                                            onChange={(e) =>
                                                                setEditMessage(
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className="w-full p-3 border border-gray-200 rounded-xl text-gray-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-burnt-umber/20 focus:border-burnt-umber"
                                                            aria-label="edit message"
                                                            rows={3}
                                                        />
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={
                                                                    handleSaveEdit
                                                                }
                                                                disabled={
                                                                    editMutation.isPending
                                                                }
                                                                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                                                            >
                                                                {t('save')}
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingReplyId(
                                                                        null
                                                                    );
                                                                    setEditMessage(
                                                                        ''
                                                                    );
                                                                }}
                                                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                                                            >
                                                                {t('cancel')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-sm whitespace-pre-wrap break-words flex-1 leading-relaxed">
                                                                {msg.message}
                                                            </p>
                                                            {isOwnMessage &&
                                                                !isInitialMessage && (
                                                                    <div className="relative">
                                                                        <button
                                                                            onClick={() =>
                                                                                setShowMenuId(
                                                                                    showMenuId ===
                                                                                        msg.id
                                                                                        ? null
                                                                                        : msg.id
                                                                                )
                                                                            }
                                                                            className="p-1 hover:bg-white/20 rounded-full transition-colors"
                                                                            aria-label="show"
                                                                        >
                                                                            <HiOutlineDotsVertical className="text-sm" />
                                                                        </button>
                                                                        <AnimatePresence>
                                                                            {showMenuId ===
                                                                                msg.id && (
                                                                                <motion.div
                                                                                    initial={{
                                                                                        opacity: 0,
                                                                                        scale: 0.95
                                                                                    }}
                                                                                    animate={{
                                                                                        opacity: 1,
                                                                                        scale: 1
                                                                                    }}
                                                                                    exit={{
                                                                                        opacity: 0,
                                                                                        scale: 0.95
                                                                                    }}
                                                                                    className="absolute right-0 mt-1 bg-white rounded-xl shadow-lg py-2 z-10 min-w-[140px] border border-gray-100"
                                                                                >
                                                                                    <button
                                                                                        onClick={() =>
                                                                                            handleEditReply(
                                                                                                msg.id,
                                                                                                msg.message
                                                                                            )
                                                                                        }
                                                                                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                                                                    >
                                                                                        <HiOutlinePencil className="text-gray-400" />
                                                                                        {t(
                                                                                            'edit'
                                                                                        )}
                                                                                    </button>
                                                                                    <button
                                                                                        onClick={() =>
                                                                                            handleDeleteReply(
                                                                                                msg.id
                                                                                            )
                                                                                        }
                                                                                        className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                                                                                    >
                                                                                        <HiOutlineTrash className="text-red-400" />
                                                                                        {t(
                                                                                            'delete'
                                                                                        )}
                                                                                    </button>
                                                                                </motion.div>
                                                                            )}
                                                                        </AnimatePresence>
                                                                    </div>
                                                                )}
                                                        </div>
                                                        <div
                                                            className={`flex items-center gap-2 mt-2 text-xs ${
                                                                isCustomer
                                                                    ? 'text-white/60'
                                                                    : 'text-gray-400'
                                                            }`}
                                                        >
                                                            <span>
                                                                {isCustomer
                                                                    ? t('you')
                                                                    : t(
                                                                          'admin'
                                                                      )}
                                                            </span>
                                                            <span>•</span>
                                                            <span>
                                                                {format(
                                                                    new Date(
                                                                        msg.createdAt
                                                                    ),
                                                                    'dd.MM.yyyy HH:mm',
                                                                    {
                                                                        locale:
                                                                            dateLocales[
                                                                                locale
                                                                            ] ||
                                                                            de
                                                                    }
                                                                )}
                                                            </span>
                                                            {msg.isEdited && (
                                                                <>
                                                                    <span>
                                                                        •
                                                                    </span>
                                                                    <span className="italic">
                                                                        {t(
                                                                            'edited'
                                                                        )}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Customer avatar */}
                                        {isCustomer && (
                                            <div className="w-8 h-8 bg-light-brown/20 rounded-full flex items-center justify-center ml-2 flex-shrink-0 self-end mb-1">
                                                <HiOutlineUser className="text-burnt-umber text-sm" />
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Reply input */}
                    <div className="p-5 border-t border-gray-100 bg-white">
                        <div className="flex gap-3">
                            <textarea
                                value={replyMessage}
                                onChange={(e) =>
                                    setReplyMessage(e.target.value)
                                }
                                placeholder={t('writeReply')}
                                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-burnt-umber/20 focus:border-burnt-umber transition-all text-sm"
                                rows={2}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendReply();
                                    }
                                }}
                            />
                            <button
                                onClick={handleSendReply}
                                disabled={
                                    !replyMessage.trim() ||
                                    replyMutation.isPending
                                }
                                className="px-5 py-3 bg-light-brown text-white rounded-xl hover:bg-light-brown/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200 h-fit self-end shadow-md hover:shadow-lg"
                            >
                                {replyMutation.isPending ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                ) : (
                                    <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
                                )}
                                <span className="font-medium">{t('send')}</span>
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-3 text-center">
                            {t('pressEnterHint')}
                        </p>
                    </div>
                </motion.div>

                {/* Info card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-100"
                >
                    <p className="text-sm text-blue-700 text-center">
                        {t('infoText')}
                    </p>
                </motion.div>
            </div>
        </main>
    );
}
