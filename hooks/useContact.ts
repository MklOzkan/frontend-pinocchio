'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contactService } from '@/services/contactService';
import { swAlert, swError } from '@/utils/swal';
import { useTranslations } from 'next-intl';


export function useContact() {
    const t = useTranslations('contactPage');

    const sendFeedbackMutation = useMutation({
        mutationFn: ({ formData, locale }: { formData: FormData; locale: string }) =>
            contactService.sendFeedback({ formData, locale }),
        onSuccess: (data) => {
            swAlert(t('successTitle'), 'success', data.message || t('successMessage'), 5000);
        },
        onError: (error: any) => {
            swError(t('errorTitle'), error.message || t('errorMessage'), false);
        }
    });

    return {
        // Mutation result
        sendFeedback: sendFeedbackMutation.mutate,
        isSendFeedbackLoading: sendFeedbackMutation.isPending,
        isSendFeedbackError: sendFeedbackMutation.isError,
        isSendFeedbackSuccess: sendFeedbackMutation.isSuccess,
        errorSendFeedback: sendFeedbackMutation.error,
    };
}