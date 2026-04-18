import { LoginSchema } from '@/utils/validations/auth-schemas';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const login = (payload: LoginSchema) => {
    return fetch(`${apiUrl}/customers/login`, {
        method: 'POST',
        body: JSON.stringify({
            email: payload.email,
            password: payload.password
        }),
        headers: {
            'Content-Type': 'application/json'
        }
    });
};

export const register = (payload: {
    name: string;
    surname: string;
    email: string;
    phone: string;
    password: string;
}) => {
    return fetch(`${apiUrl}/customers/register`, {
        method: 'POST',
        body: JSON.stringify({
            name: payload.name,
            surname: payload.surname,
            email: payload.email,
            phone: payload.phone,
            password: payload.password
        }),
        headers: {
            'Content-Type': 'application/json'
        }
    });
};
