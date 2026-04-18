import Swal, { SweetAlertIcon, SweetAlertResult } from 'sweetalert2';

// Alert with auto-close timer
export const swAlert = (
    title: string,
    icon: SweetAlertIcon = 'info',
    text: string = '',
    timer: number = 4000
): void => {
    Swal.fire({
        title,
        text,
        icon,
        backdrop: true,
        timer,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
            container: 'swal-container',
            popup: 'swal-popup',
            title: 'swal-title',
            htmlContainer: 'swal-content'
        }
    });
};

// Confirmation dialog
export const swConfirm = (
    title: string,
    icon: SweetAlertIcon = 'question',
    text: string = '',
    confirmButtonText: string = 'Yes',
    cancelButtonText: string = 'Cancel'
): Promise<SweetAlertResult> => {
    return Swal.fire({
        title,
        text,
        icon,
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText,
        reverseButtons: true,
        focusCancel: true,
        customClass: {
            confirmButton: 'swal-confirm-btn',
            cancelButton: 'swal-cancel-btn'
        },
        buttonsStyling: false
    });
};

// Toast notification
export const swToast = (
    title: string,
    icon: SweetAlertIcon = 'info',
    position: 'top' | 'top-start' | 'top-end' | 'center' | 'center-start' | 'center-end' | 'bottom' | 'bottom-start' | 'bottom-end' = 'top-end'
): void => {
    const Toast = Swal.mixin({
        toast: true,
        position,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        },
        customClass: {
            popup: 'swal-toast-popup'
        }
    });
    
    Toast.fire({
        icon,
        title
    });
};

// Success alert
export const swSuccess = (
    title: string,
    text: string = '',
    timer: number = 3000
): void => {
    swAlert(title, 'success', text, timer);
};

// Error alert
export const swError = (
    title: string,
    text: string = '',
    showConfirmButton: boolean = true
): void => {
    Swal.fire({
        title,
        text,
        icon: 'error',
        showConfirmButton,
        confirmButtonText: 'OK',
        customClass: {
            confirmButton: 'swal-error-btn'
        },
        buttonsStyling: false
    });
};

// Warning alert
export const swWarning = (
    title: string,
    text: string = '',
    timer: number = 4000
): void => {
    swAlert(title, 'warning', text, timer);
};

// Info alert
export const swInfo = (
    title: string,
    text: string = '',
    timer: number = 4000
): void => {
    swAlert(title, 'info', text, timer);
};

// Delete confirmation
export const swDeleteConfirm = (
    itemName: string = 'this item',
    title: string = 'Are you sure?',
    text: string = `You won't be able to revert this!`
): Promise<SweetAlertResult> => {
    return Swal.fire({
        title,
        text: text || `Do you want to delete ${itemName}? You won't be able to revert this!`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
        focusCancel: true,
        customClass: {
            confirmButton: 'swal-delete-btn',
            cancelButton: 'swal-cancel-btn'
        },
        buttonsStyling: false
    });
};

// Loading alert
export const swLoading = (
    title: string = 'Loading...',
    text: string = 'Please wait'
): void => {
    Swal.fire({
        title,
        text,
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });
};

// Close any open Swal
export const swClose = (): void => {
    Swal.close();
};

// Input dialog
export const swInput = (
    title: string,
    inputPlaceholder: string = '',
    inputValue: string = ''
): Promise<SweetAlertResult> => {
    return Swal.fire({
        title,
        input: 'text',
        inputPlaceholder,
        inputValue,
        showCancelButton: true,
        confirmButtonText: 'Submit',
        cancelButtonText: 'Cancel',
        inputValidator: (value: string) => {
            if (!value) {
                return 'You need to write something!';
            }
            return null;
        },
        customClass: {
            confirmButton: 'swal-confirm-btn',
            cancelButton: 'swal-cancel-btn'
        },
        buttonsStyling: false
    });
};

// Custom styled success toast
export const swSuccessToast = (title: string): void => {
    swToast(title, 'success');
};

// Custom styled error toast
export const swErrorToast = (title: string): void => {
    swToast(title, 'error');
};

// Custom styled warning toast
export const swWarningToast = (title: string): void => {
    swToast(title, 'warning');
};

// Custom styled info toast
export const swInfoToast = (title: string): void => {
    swToast(title, 'info');
};