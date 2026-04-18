'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { de, enUS, it, Locale as DateFnsLocale } from 'date-fns/locale';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import {
    HiOutlineMail,
    HiOutlineMailOpen,
    HiOutlineChat,
    HiOutlinePaperAirplane,
    HiOutlineDotsVertical,
    HiOutlinePencil,
    HiOutlineTrash,
    HiOutlineArrowLeft,
    HiOutlineInbox,
    HiOutlineUser,
    HiOutlineClock
} from 'react-icons/hi';
import { feedbackService } from '@/services/feedbackService';
import { MessagesFeedback } from '@/types/feedback-types';
import { useFeedbackSocket } from '@/hooks/useFeedbackSocket';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function MessagesPage() {
    const t = useTranslations('messagesPage');
    const locale = useLocale();
    const queryClient = useQueryClient();
    const { data: session, status } = useRequireAuth();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [selectedFeedback, setSelectedFeedback] =
        useState<MessagesFeedback | null>(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
    const [editMessage, setEditMessage] = useState('');
    const [showMenuId, setShowMenuId] = useState<number | null>(null);

    const dateLocales: Record<string, DateFnsLocale> = {
        de: de,
        en: enUS,
        it: it
    };

    // Fetch all messages
    const { data: messages, isLoading } = useQuery<MessagesFeedback[]>({
        queryKey: ['myMessages'],
        queryFn: () => feedbackService.getMyMessages(),
        enabled: status === 'authenticated'
    });

    // Fetch single message detail
    const { data: feedbackDetail, refetch: refetchDetail } =
        useQuery<MessagesFeedback>({
            queryKey: ['messageDetail', selectedFeedback?.id],
            queryFn: () => feedbackService.getMessageById(selectedFeedback!.id),
            enabled: !!selectedFeedback?.id
        });

    // Handle admin reply via WebSocket
    const handleAdminReply = useCallback(
        (data: { feedbackId: number }) => {
            queryClient.invalidateQueries({ queryKey: ['myMessages'] });
            if (selectedFeedback?.id === data.feedbackId) {
                refetchDetail();
            }
            toast.info(t('toast.newAdminReply'));
        },
        [queryClient, selectedFeedback?.id, refetchDetail, t]
    );

    // WebSocket connection for real-time updates
    const { isConnected } = useFeedbackSocket({
        onAdminReply: handleAdminReply
    });

    // Reply mutation
    const replyMutation = useMutation({
        mutationFn: (message: string) =>
            feedbackService.customerReply(selectedFeedback!.id, { message }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['myMessages'] });
            queryClient.invalidateQueries({
                queryKey: ['messageDetail', selectedFeedback?.id]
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
        }) => feedbackService.customerEditReply(replyId, { message }),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['messageDetail', selectedFeedback?.id]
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
            feedbackService.customerDeleteReply(replyId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['messageDetail', selectedFeedback?.id]
            });
            toast.success(t('toast.replyDeleted'));
        },
        onError: () => {
            toast.error(t('toast.deleteError'));
        }
    });

    // Scroll to bottom when new message arrives
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [feedbackDetail?.replies]);

    const handleSendReply = async () => {
        if (!replyMessage.trim() || !selectedFeedback) return;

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

    const currentUserEmail = session?.user?.email || '';
    const displayFeedback = feedbackDetail || selectedFeedback;

    // Combine initial message with replies
    const allMessages = displayFeedback
        ? [
              {
                  id: displayFeedback.id,
                  message: displayFeedback.message,
                  senderType: 'customer' as const,
                  senderEmail: displayFeedback.userEmail,
                  createdAt: displayFeedback.createdAt,
                  isEdited: false,
                  isInitial: true
              },
              ...(displayFeedback.replies || []).map((r) => ({
                  ...r,
                  isInitial: false
              }))
          ].sort(
              (a, b) =>
                  new Date(a.createdAt).getTime() -
                  new Date(b.createdAt).getTime()
          )
        : [];

    // Loading state
    if (status === 'loading' || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-burnt-umber"></div>
                    <p className="mt-4 text-gray-600">{t('loading')}</p>
                </div>
            </div>
        );
    }

    if (status !== 'authenticated') {
        return null;
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-light-brown rounded-xl flex items-center justify-center">
                        <HiOutlineChat className="text-white text-2xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {t('title')}
                        </h1>
                        <p className="text-sm text-gray-500">
                            {t('subtitle')}
                            {isConnected && (
                                <span className="ml-2 inline-flex items-center gap-1 text-green-600">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    {t('liveUpdates')}
                                </span>
                            )}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* No messages state */}
            {(!messages || messages.length === 0) && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center"
                >
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <HiOutlineInbox className="text-4xl text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {t('noMessages')}
                    </h3>
                    <p className="text-gray-500">{t('noMessagesDesc')}</p>
                </motion.div>
            )}

            {/* Messages layout */}
            {messages && messages.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Messages list */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`lg:col-span-1 ${selectedFeedback ? 'hidden lg:block' : ''}`}
                    >
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-4 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <HiOutlineMail className="text-burnt-umber" />
                                    {t('yourMessages')}
                                    <span className="ml-auto bg-light-brown text-white text-xs px-2 py-1 rounded-full">
                                        {messages.length}
                                    </span>
                                </h2>
                            </div>
                            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                                {messages.map((msg) => (
                                    <button
                                        key={msg.id}
                                        onClick={() => setSelectedFeedback(msg)}
                                        className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                                            selectedFeedback?.id === msg.id
                                                ? 'bg-light-brown/5 border-l-4 border-burnt-umber'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                                    msg.isReadByCustomer
                                                        ? 'bg-gray-100'
                                                        : 'bg-light-brown'
                                                }`}
                                            >
                                                {msg.isReadByCustomer ? (
                                                    <HiOutlineMailOpen className="text-gray-500" />
                                                ) : (
                                                    <HiOutlineMail className="text-white" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3
                                                    className={`font-medium truncate ${
                                                        msg.isReadByCustomer
                                                            ? 'text-gray-700'
                                                            : 'text-gray-900'
                                                    }`}
                                                >
                                                    {msg.subject}
                                                </h3>
                                                <p className="text-sm text-gray-500 truncate mt-1">
                                                    {msg.message}
                                                </p>
                                                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                                    <HiOutlineClock className="w-3 h-3" />
                                                    {format(
                                                        new Date(msg.createdAt),
                                                        'dd.MM.yyyy',
                                                        {
                                                            locale:
                                                                dateLocales[
                                                                    locale
                                                                ] || de
                                                        }
                                                    )}
                                                    {msg.replies &&
                                                        msg.replies.length >
                                                            0 && (
                                                            <span className="ml-auto flex items-center gap-1">
                                                                <HiOutlineChat className="w-3 h-3" />
                                                                {
                                                                    msg.replies
                                                                        .length
                                                                }
                                                            </span>
                                                        )}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Message detail / Chat view */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`lg:col-span-2 ${!selectedFeedback ? 'hidden lg:block' : ''}`}
                    >
                        {!selectedFeedback ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center h-full flex flex-col items-center justify-center min-h-[500px]">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <HiOutlineChat className="text-4xl text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {t('selectMessage')}
                                </h3>
                                <p className="text-gray-500">
                                    {t('selectMessageDesc')}
                                </p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[700px]">
                                {/* Chat header */}
                                <div className="p-4 border-b border-gray-100 bg-gray-50">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() =>
                                                setSelectedFeedback(null)
                                            }
                                            className="lg:hidden p-2 hover:bg-gray-200 rounded-lg transition-colors"
                                            aria-label="Back to messages list"
                                        >
                                            <HiOutlineArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div className="w-10 h-10 bg-light-brown rounded-full flex items-center justify-center">
                                            <HiOutlineUser className="text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h2 className="font-semibold text-gray-900 truncate">
                                                {displayFeedback?.subject}
                                            </h2>
                                            <p className="text-xs text-gray-500">
                                                {format(
                                                    new Date(
                                                        displayFeedback?.createdAt ||
                                                            ''
                                                    ),
                                                    'dd.MM.yyyy HH:mm',
                                                    {
                                                        locale:
                                                            dateLocales[
                                                                locale
                                                            ] || de
                                                    }
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Chat messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                                    <AnimatePresence>
                                        {allMessages.map((msg, index) => {
                                            const isCustomer =
                                                msg.senderType === 'customer';
                                            const isOwnMessage =
                                                isCustomer &&
                                                msg.senderEmail ===
                                                    currentUserEmail;
                                            const isEditing =
                                                editingReplyId === msg.id;
                                            const isInitialMessage =
                                                'isInitial' in msg &&
                                                msg.isInitial;

                                            return (
                                                <motion.div
                                                    key={`${msg.id}-${index}`}
                                                    initial={{
                                                        opacity: 0,
                                                        y: 10
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0
                                                    }}
                                                    className={`flex ${
                                                        isCustomer
                                                            ? 'justify-end'
                                                            : 'justify-start'
                                                    }`}
                                                >
                                                    <div
                                                        className={`max-w-[80%] ${
                                                            isCustomer
                                                                ? 'order-2'
                                                                : 'order-1'
                                                        }`}
                                                    >
                                                        <div
                                                            className={`rounded-2xl px-4 py-3 ${
                                                                isCustomer
                                                                    ? 'bg-light-brown text-white rounded-br-md'
                                                                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-md shadow-sm'
                                                            }`}
                                                        >
                                                            {isEditing ? (
                                                                <div className="space-y-2">
                                                                    <textarea
                                                                        value={
                                                                            editMessage
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            setEditMessage(
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            )
                                                                        }
                                                                        className="w-full p-2 border rounded-lg text-gray-900 text-sm resize-none"
                                                                        aria-label="text area"
                                                                        rows={3}
                                                                    />
                                                                    <div className="flex gap-2">
                                                                        <button
                                                                            onClick={
                                                                                handleSaveEdit
                                                                            }
                                                                            className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
                                                                        >
                                                                            {t(
                                                                                'save'
                                                                            )}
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
                                                                            className="px-3 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600 transition-colors"
                                                                        >
                                                                            {t(
                                                                                'cancel'
                                                                            )}
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <p className="text-sm whitespace-pre-wrap break-words flex-1">
                                                                            {
                                                                                msg.message
                                                                            }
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
                                                                                        className="p-1 hover:bg-white/20 rounded transition-colors"
                                                                                        arial-label="Options"
                                                                                        title="ownMessages"
                                                                                    >
                                                                                        <HiOutlineDotsVertical className="text-xs" />
                                                                                    </button>
                                                                                    {showMenuId ===
                                                                                        msg.id && (
                                                                                        <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg py-1 z-10 min-w-[120px] border border-gray-100">
                                                                                            <button
                                                                                                onClick={() =>
                                                                                                    handleEditReply(
                                                                                                        msg.id,
                                                                                                        msg.message
                                                                                                    )
                                                                                                }
                                                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                                                                            >
                                                                                                <HiOutlinePencil className="text-xs" />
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
                                                                                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                                                                                            >
                                                                                                <HiOutlineTrash className="text-xs" />
                                                                                                {t(
                                                                                                    'delete'
                                                                                                )}
                                                                                            </button>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                    </div>
                                                                    <div
                                                                        className={`flex items-center gap-2 mt-2 text-xs ${
                                                                            isCustomer
                                                                                ? 'text-white/70'
                                                                                : 'text-gray-500'
                                                                        }`}
                                                                    >
                                                                        <span>
                                                                            {isCustomer
                                                                                ? t(
                                                                                      'you'
                                                                                  )
                                                                                : t(
                                                                                      'admin'
                                                                                  )}
                                                                        </span>
                                                                        <span>
                                                                            •
                                                                        </span>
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
                                                                                <span>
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
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Reply input */}
                                <div className="p-4 border-t border-gray-100 bg-white">
                                    <div className="flex gap-3">
                                        <textarea
                                            value={replyMessage}
                                            onChange={(e) =>
                                                setReplyMessage(e.target.value)
                                            }
                                            placeholder={t('writeReply')}
                                            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-burnt-umber/20 focus:border-burnt-umber transition-all"
                                            rows={2}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' &&
                                                    !e.shiftKey
                                                ) {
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
                                            className="px-4 py-3 bg-light-brown text-white rounded-xl hover:bg-light-brown/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors h-fit self-end"
                                        >
                                            {replyMutation.isPending ? (
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            ) : (
                                                <HiOutlinePaperAirplane className="w-5 h-5 rotate-90" />
                                            )}
                                            <span className="hidden sm:inline">
                                                {t('send')}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </div>
    );
}
