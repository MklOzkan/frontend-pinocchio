import * as yup from 'yup';

export const reservationSchema = yup.object({
    firstName: yup
        .string()
        .required('First name is required')
        .min(2, 'First name must be at least 2 characters')
        .max(50, 'First name must be less than 50 characters'),
    lastName: yup
        .string()
        .required('Last name is required')
        .min(2, 'Last name must be at least 2 characters')
        .max(50, 'Last name must be less than 50 characters'),
    email: yup
        .string()
        .required('Email is required')
        .email('Please enter a valid email address'),
    phone: yup
        .string()
        .required('Phone number is required')
        .matches(/^[\+]?[0-9][\d]{0,15}$/, 'Please enter a valid phone number'),
    date: yup
        .string()
        .required('Reservation date is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date'),
    time: yup.string().required('Reservation time is required'),
    partySize: yup
        .number()
        .required('Number of guests is required')
        .min(1, 'At least 1 guest is required')
        .max(130, 'Maximum 130 guests allowed'),
    message: yup.string().max(500, 'Message must be less than 500 characters')
});

export const editReservationSchema = yup.object({
    firstName: yup
        .string()
        .required('First name is required')
        .min(2, 'First name must be at least 2 characters')
        .max(50, 'First name must be less than 50 characters'),
    lastName: yup
        .string()
        .required('Last name is required')
        .min(2, 'Last name must be at least 2 characters')
        .max(50, 'Last name must be less than 50 characters'),
    email: yup
        .string()
        .required('Email is required')
        .email('Please enter a valid email address'),
    phone: yup
        .string()
        .required('Phone number is required')
        .matches(/^[\+]?[0-9][\d]{0,15}$/, 'Please enter a valid phone number'),
    reservationDate: yup
        .string()
        .required('Reservation date is required')
        .matches(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date'),
    reservationTime: yup.string().required('Reservation time is required'),
    partySize: yup
        .number()
        .required('Number of guests is required')
        .min(1, 'At least 1 guest is required')
        .max(130, 'Maximum 130 guests allowed'),
    specialRequests: yup
        .string()
        .max(500, 'Message must be less than 500 characters')
});

export type ReservationSchema = yup.InferType<typeof reservationSchema>;
export type EditReservationSchema = yup.InferType<typeof editReservationSchema>;
