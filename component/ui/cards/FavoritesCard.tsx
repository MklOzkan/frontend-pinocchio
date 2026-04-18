'use client';
import React, { useEffect, useState } from 'react';
import { ProductResponseForUser } from '@/types/category-product-types';
import Image from 'next/image';
// Use next/image where possible; pass `unoptimized` for blob URLs so Next's
// optimizer doesn't try to fetch blob: URLs server-side. Data URIs are
// converted to blob URLs above and then passed to Image.
import { BsPlusLg } from 'react-icons/bs';
import { GoHeartFill, GoHeart } from 'react-icons/go';
// removed unused icon import
import { IoIosInformationCircleOutline } from 'react-icons/io';
import { LuCircleFadingPlus } from 'react-icons/lu';
import { useFavorites } from '@/hooks/useFavorites';
import { toast } from 'sonner';
import { useAppAuth } from '@/hooks/useAppAuth';

export default function FavoritesCard({
    product
}: {
    product: ProductResponseForUser;
}) {
    const { customerId } = useAppAuth();
    const userId = customerId ?? null;
    const [isAllergic, setIsAllergic] = useState(false);
    const [favoritesList, setFavoritesList] = useState<number[]>([]);
    // Use the centralized hook for favorites (query + toggle mutation)
    const { favorites, toggleFavorite } = useFavorites(userId);

    // derive a numeric favoritesList for local comparisons
    const favoritesListMemo = React.useMemo(() => {
        return favorites ? favorites.map((f) => Number(f.productId)) : [];
    }, [favorites]);

    // keep the legacy state in sync for minimal changes to existing UI
    useEffect(() => {
        setFavoritesList(favoritesListMemo);
    }, [favoritesListMemo]);

    // If the product image is a data URI (base64), convert it to a blob URL
    // so DevTools and React props don't contain the massive base64 string.
    const [imgSrc, setImgSrc] = useState<string | undefined>(product.image);

    useEffect(() => {
        let objectUrl: string | undefined;
        const tryConvert = async () => {
            const src = product.image;
            if (!src) return setImgSrc(undefined);

            if (src.startsWith('data:')) {
                try {
                    const res = await fetch(src);
                    const blob = await res.blob();
                    objectUrl = URL.createObjectURL(blob);
                    setImgSrc(objectUrl);
                } catch (err) {
                    console.error(
                        'Failed to convert data URI to blob URL',
                        err
                    );
                    setImgSrc(src);
                }
            } else {
                setImgSrc(src);
            }
        };

        tryConvert();

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [product.image]);

    // no-op effect removed

    const onAddToCart = () => {
        // Logic to add product to cart
    };
    const onToggleFavorite = () => {
        if (userId) {
            toggleFavorite(Number(product.id));
        } else {
            const id = toast.custom(() => (
                <div className="">
                    <div className="pointer-events-auto bg-light-brown p-4 rounded-xl text-white">
                        <p>You need to be logged in to add favorites</p>
                    </div>
                </div>
            ));

            // auto-dismiss after 2.5s
            setTimeout(() => toast.dismiss(id), 2500);
        }
    };
    return (
        <div className="flex flex-col w-full h-full  rounded-3xl overflow-hidden shadow-lg border border-gray-300">
            <div className="relative w-full h-[256px]">
                {imgSrc ? (
                    <Image
                        src={imgSrc}
                        alt={product.name}
                        fill
                        className="rounded-t-3xl object-cover"
                        unoptimized
                    />
                ) : (
                    <div className="w-full h-full bg-gray-100 rounded-t-3xl" />
                )}
                <div className="absolute top-0 right-0 ">
                    <div
                        className="relative inline-block"
                        onMouseEnter={() => setIsAllergic(true)}
                        onMouseLeave={() => setIsAllergic(false)}
                    >
                        <button
                            type="button"
                            aria-haspopup="true"
                            className="bg-black/50 bg-opacity-75 rounded-xl rounded-t-none rounded-r-none p-2 flex items-center gap-1 text-white"
                        >
                            <IoIosInformationCircleOutline
                                size={30}
                                className="text-lg"
                            />
                            <span className="text-sm font-medium ">
                                Allergene
                            </span>
                        </button>

                        {/* Hover popup: positioned to the left of the button */}
                        {isAllergic && (
                            <div
                                role="tooltip"
                                className="absolute right-full top-0 mr-0 w-48 bg-black/50 rounded-md shadow-lg border border-gray-200 p-2 text-sm text-white z-50"
                            >
                                <ul className="space-y-1">
                                    {/* Use product.allergens as allergen list when available; otherwise show sample items */}
                                    {Array.isArray(product.allergens) &&
                                    product.allergens.length > 0 ? (
                                        product.allergens.map((m, i) => (
                                            <li key={i}>{m.name}</li>
                                        ))
                                    ) : (
                                        <li>No allergens found</li>
                                    )}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex w-full flex-col flex-grow">
                <div className="flex flex-col w-full justify-between items-center gap-5 bg-burlywood p-4 rounded-b-3xl">
                    <div className="flex w-full justify-between text-burnt-umber">
                        <h2 className="text-xl font-semibold">
                            {product.name}
                        </h2>
                        <span className="text-lg font-bold">
                            CHF {product.price}
                        </span>
                    </div>
                    <div className="w-full flex items-center gap-2">
                        <svg
                            width="30"
                            height="35"
                            viewBox="0 0 24 25"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M16 21.5C14.6153 21.5 13.4358 21.0128 12.4615 20.0385C11.4872 19.0642 11 17.8847 11 16.5C11 15.1153 11.4872 13.9358 12.4615 12.9615C13.4358 11.9872 14.6153 11.5 16 11.5C17.3847 11.5 18.5642 11.9872 19.5385 12.9615C20.5128 13.9358 21 15.1153 21 16.5C21 17.8847 20.5128 19.0642 19.5385 20.0385C18.5642 21.0128 17.3847 21.5 16 21.5ZM16 20.5C17.1 20.5 18.0417 20.1083 18.825 19.325C19.6083 18.5417 20 17.6 20 16.5C20 15.4 19.6083 14.4583 18.825 13.675C18.0417 12.8917 17.1 12.5 16 12.5C14.9 12.5 13.9583 12.8917 13.175 13.675C12.3917 14.4583 12 15.4 12 16.5C12 17.6 12.3917 18.5417 13.175 19.325C13.9583 20.1083 14.9 20.5 16 20.5ZM4.6155 19.5C4.15517 19.5 3.77083 19.3458 3.4625 19.0375C3.15417 18.7292 3 18.3448 3 17.8845V11.0155C3 10.8822 3.02533 10.7296 3.076 10.5578C3.12667 10.3859 3.177 10.2333 3.227 10.1L5.45775 5.1155H4.65375C4.43458 5.1155 4.26442 5.05492 4.14325 4.93375C4.02208 4.81258 3.9615 4.64233 3.9615 4.423V4.19225C3.9615 3.97308 4.02208 3.80292 4.14325 3.68175C4.26442 3.56058 4.43458 3.5 4.65375 3.5H10.3463C10.5654 3.5 10.7356 3.56058 10.8568 3.68175C10.9779 3.80292 11.0385 3.97308 11.0385 4.19225V4.423C11.0385 4.64233 10.9779 4.81258 10.8568 4.93375C10.7356 5.05492 10.5654 5.1155 10.3463 5.1155H9.54225L12.0385 10.7615C11.9013 10.8385 11.7647 10.9302 11.6287 11.0365C11.4929 11.143 11.3577 11.2616 11.223 11.3923L8.46925 5.1155H6.53075L4 10.8423V17.8845C4 18.064 4.05767 18.2115 4.173 18.327C4.2885 18.4423 4.436 18.5 4.6155 18.5H9.2885C9.33333 18.6833 9.39133 18.8593 9.4625 19.028C9.53367 19.1965 9.61158 19.3538 9.69625 19.5H4.6155ZM16 10.1155C15.5692 10 15.2115 9.76792 14.927 9.41925C14.6423 9.07058 14.5 8.66158 14.5 8.19225C14.5 7.72308 14.6423 7.31408 14.927 6.96525C15.2115 6.61658 15.5692 6.38458 16 6.26925V10.1155C16.1153 9.68467 16.3474 9.32692 16.6962 9.04225C17.0449 8.75758 17.4538 8.61525 17.923 8.61525C18.3923 8.61525 18.8013 8.75758 19.15 9.04225C19.4987 9.32692 19.7307 9.68467 19.8463 10.1155H16Z"
                                fill="#7B2D26"
                            />
                        </svg>

                        <p className="text-sm text-burnt-umber">
                            {product.defaultMaterials
                                .map((material) => material.name)
                                .join(', ')}
                        </p>
                    </div>
                </div>

                <div className="flex justify-between items-center mt-auto py-2 px-5">
                    <div className="flex items-center gap-2">
                        <LuCircleFadingPlus className=" text-lg text-burnt-umber" />
                        <span className="text-sm font-medium text-burnt-umber">
                            Extras
                        </span>
                    </div>
                    <button
                        onClick={() => onToggleFavorite()}
                        className="flex items-center gap-2 cursor-pointer"
                        title={
                            favoritesList.includes(product.id)
                                ? 'Remove favorite'
                                : 'Add favorite'
                        }
                    >
                        {favoritesList.includes(product.id) ? (
                            <GoHeartFill
                                size={20}
                                className="text-lg text-red-500"
                            />
                        ) : (
                            <GoHeart
                                size={20}
                                className="text-lg text-burnt-umber"
                            />
                        )}
                        <span className="text-sm font-medium text-burnt-umber">
                            Favorite
                        </span>
                    </button>
                </div>
            </div>
            <button
                className="flex justify-center items-center py-3 m-4 text-white font-semibold rounded-full bg-light-brown cursor-pointer hover:bg-[#5a181d] transition-colors duration-200"
                onClick={() => onAddToCart()}
            >
                <BsPlusLg size={30} className="mr-4 " />
                In den Warenkorb
            </button>
        </div>
    );
}
