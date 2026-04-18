import * as y from "yup";

export const LoginSchema = y.object({
    email: y.string().min(1, {message: "Email is required."}),
    password: y.string().min(1, {message: "Password is required."})
});

export const RegisterSchema = y.object({
    firstName: y.string().min(1, { message: "First name is required." }),
    lastName: y.string().min(1, { message: "Last name is required." }),
    phoneNumber: y.string()
        .matches(/^\d{10}$/, 'Phone number must be 10 digits'),
    password: y.string().min(1, { message: "Password is required." }),
    email: y.string().email('Invalid email format').required('Email is required')
});

export type LoginSchema = y.InferType<typeof LoginSchema>;
export type RegisterSchema = y.InferType<typeof RegisterSchema>;