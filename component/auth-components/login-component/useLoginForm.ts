import { useState } from 'react';
import { useTranslations } from 'next-intl';

export function useLoginForm(loginFields: { name: string }[]) {
    const [formValues, setFormValues] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);
    const t = useTranslations();

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormValues((prev) => ({
            ...prev,
            [name]: value
        }));

        const updatedValues = { ...formValues, [name]: value };
        const isValid = loginFields.every(
            (field) =>
                updatedValues[field.name] &&
                updatedValues[field.name].trim() !== ''
        );
        setIsFormValid(isValid);
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    return {
        t,
        formValues,
        setFormValues,
        showPassword,
        setShowPassword,
        isFormValid,
        setIsFormValid,
        handleInputChange,
        togglePasswordVisibility
    };
}
