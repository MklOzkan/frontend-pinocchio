import * as y from 'yup';

export const createAddressSchema = (t: (key: string) => string) => {
    return y.object({
        streetName: y.string().required(t('validation.streetName.required')),
        buildingNumber: y
            .string()
            .required(t('validation.buildingNumber.required')),
        postalCode: y
            .string()
            .required(t('validation.postalCode.required'))
            .matches(/^\d{4,5}$/, t('validation.postalCode.invalidPostalCode')),
        localityName: y
            .string()
            .required(t('validation.localityName.required')),
        countryName: y
            .string()
            .required(t('validation.countryName.required'))
    });
}
