import * as y from "yup";

export const loginSchema = y.object({
    email: y.string().min(1, {message: "Email is required."}).email("Invalid email format."),
    password: y.string().min(3, {message: "Password is required."})
});