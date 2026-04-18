'use client';

import { useRestaurantInfo } from '@/hooks/useRestaurantInfo';

export function RestaurantJsonLd() {
    const { info, hasInfo } = useRestaurantInfo();

    if (!hasInfo) return null;

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Restaurant',
        name: info.restaurantName,
        url: info.website,
        telephone: info.phone,
        email: info.email?.trim(),
        address: {
            '@type': 'PostalAddress',
            streetAddress: `${info.street} ${info.streetNo}`.trim(),
            addressLocality: info.city,
            postalCode: info.postalCode,
            addressCountry: 'CH'
        },
        servesCuisine: ['Italian', 'Pizza', 'Pasta', 'Mediterranean'],
        priceRange: '$$',
        sameAs: [
            info.facebookLink,
            info.instagramLink,
            info.youtubeLink
        ].filter(Boolean)
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}
