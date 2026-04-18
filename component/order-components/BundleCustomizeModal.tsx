'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { IoCloseCircleOutline } from 'react-icons/io5';
import { FiPackage } from 'react-icons/fi';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { useScreenSize } from '@/hooks/useScreenSize';
import { CampaignResponse } from '@/types/campaign-types';
import { ProductResponseForUser, MaterialResponseForUser } from '@/types/category-product-types';
import { productsService } from '@/services/productsService';
import Loading from '@/component/ui/loading';

interface BundleItemState {
    productId: number;
    selectedMaterials: number[];
    note: string;
}

interface BundleCustomizeModalProps {
    campaign: CampaignResponse;
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (items: { productId: number; materialsIds: number[]; note: string; materials: { id: number; name: string; pricePerUnit: number; isAvailable: boolean; type: 'ADDABLE' }[] }[]) => void;
    isAdding: boolean;
}

export default function BundleCustomizeModal({
    campaign,
    isOpen,
    onClose,
    onConfirm,
    isAdding
}: BundleCustomizeModalProps) {
    const t = useTranslations('campaign');
    const tCart = useTranslations('addToCart');
    const locale = useLocale();
    const { isMobile } = useScreenSize({ mobile: 640 });

    // Fetch all products to get category.availableMaterials for each bundle item
    const { data: allProducts, isLoading: isLoadingProducts } = useQuery<ProductResponseForUser[]>({
        queryKey: ['products', locale],
        queryFn: () => productsService.getProducts({ locale }),
        enabled: isOpen,
        staleTime: 1000 * 60 * 5
    });

    // Map campaign items to their full product data
    const bundleProducts = useMemo(() => {
        if (!allProducts || !campaign.items) return [];
        return campaign.items.map(item => {
            const fullProduct = allProducts.find(p => p.id === item.productId);
            return {
                campaignItem: item,
                product: fullProduct || null
            };
        });
    }, [allProducts, campaign.items]);

    // Per-product state for materials and notes
    const [itemStates, setItemStates] = useState<BundleItemState[]>([]);

    // Initialize/reset item states when campaign changes or modal opens
    useEffect(() => {
        if (isOpen && campaign.items) {
            setItemStates(
                campaign.items.map(item => ({
                    productId: item.productId,
                    selectedMaterials: [],
                    note: ''
                }))
            );
        }
    }, [isOpen, campaign.id, campaign.items]);

    const handleMaterialToggle = useCallback((productId: number, materialId: number) => {
        setItemStates(prev => prev.map(state => {
            if (state.productId !== productId) return state;
            const has = state.selectedMaterials.includes(materialId);
            return {
                ...state,
                selectedMaterials: has
                    ? state.selectedMaterials.filter(id => id !== materialId)
                    : [...state.selectedMaterials, materialId]
            };
        }));
    }, []);

    const handleNoteChange = useCallback((productId: number, note: string) => {
        setItemStates(prev => prev.map(state =>
            state.productId === productId ? { ...state, note } : state
        ));
    }, []);

    // Calculate extras total across all products
    const extrasTotal = useMemo(() => {
        let total = 0;
        for (const state of itemStates) {
            const bp = bundleProducts.find(bp => bp.campaignItem.productId === state.productId);
            if (!bp?.product?.category?.availableMaterials) continue;
            for (const matId of state.selectedMaterials) {
                const mat = bp.product.category.availableMaterials.find(m => m.id === matId);
                if (mat) total += mat.currentPrice;
            }
        }
        return total;
    }, [itemStates, bundleProducts]);

    const bundlePrice = campaign.bundleInfo?.bundlePrice || 0;
    const originalTotal = campaign.bundleInfo?.originalTotal || 0;
    const displayTotal = bundlePrice + extrasTotal;
    const displayOriginal = originalTotal + extrasTotal;

    const handleConfirm = () => {
        const items = itemStates.map(state => {
            const bp = bundleProducts.find(bp => bp.campaignItem.productId === state.productId);
            const availableMaterials = bp?.product?.category?.availableMaterials || [];
            const selectedMaterialObjects = state.selectedMaterials.map(matId => {
                const mat = availableMaterials.find(m => m.id === matId);
                return {
                    id: matId,
                    name: mat?.name || '',
                    pricePerUnit: mat?.currentPrice || 0,
                    isAvailable: true as const,
                    type: 'ADDABLE' as const
                };
            });
            return {
                productId: state.productId,
                materialsIds: state.selectedMaterials,
                note: state.note,
                materials: selectedMaterialObjects
            };
        });
        onConfirm(items);
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/30 z-100 transition-opacity duration-300"
                onClick={onClose}
            />

            {/* Modal */}
            <div
                className={`fixed z-110 bg-white transform transition-transform duration-300 flex flex-col ${
                    isMobile
                        ? 'inset-0 px-2 py-4 min-h-[100dvh]'
                        : 'mx-auto left-0 right-0 top-[5%] max-w-lg max-h-[90vh] rounded-lg shadow-lg'
                }`}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 bg-white shadow-lg rounded-t-lg flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white bg-burnt-umber">
                            <FiPackage className="w-2.5 h-2.5" />
                            {t('bundle')}
                        </span>
                        <h2 className="text-black text-md md:text-xl font-semibold md:font-bold">
                            {campaign.title}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <IoCloseCircleOutline
                            size={isMobile ? 26 : 30}
                            color="black"
                        />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 px-4 py-2">
                    {/* Campaign image */}
                    {campaign.imageUrl && (
                        <div className="relative w-full h-32 md:h-40 rounded-xl overflow-hidden bg-gray-100 mb-4">
                            <Image
                                src={campaign.imageUrl}
                                alt={campaign.title}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 500px"
                            />
                        </div>
                    )}

                    {isLoadingProducts ? (
                        <div className="flex justify-center py-8">
                            <Loading />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bundleProducts.map(({ campaignItem, product }, index) => {
                                const state = itemStates.find(s => s.productId === campaignItem.productId);
                                const availableMaterials = product?.category?.availableMaterials || [];

                                return (
                                    <BundleProductSection
                                        key={campaignItem.productId}
                                        productName={campaignItem.productName}
                                        productImage={campaignItem.productImage}
                                        productDescription={product?.description || campaignItem.productDescription}
                                        defaultMaterials={product?.defaultMaterials || []}
                                        availableMaterials={availableMaterials}
                                        selectedMaterials={state?.selectedMaterials || []}
                                        note={state?.note || ''}
                                        onMaterialToggle={(matId) => handleMaterialToggle(campaignItem.productId, matId)}
                                        onNoteChange={(note) => handleNoteChange(campaignItem.productId, note)}
                                        isMobile={isMobile}
                                        isLast={index === bundleProducts.length - 1}
                                    />
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center p-4 gap-4 bg-white border-t border-gray-200 rounded-b-lg flex-shrink-0">
                    {/* Price display */}
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-400 line-through text-xs md:text-sm">
                                CHF {displayOriginal.toFixed(2)}
                            </span>
                            <span className="text-light-brown font-bold text-sm md:text-lg">
                                CHF {displayTotal.toFixed(2)}
                            </span>
                        </div>
                        {campaign.bundleInfo?.savings && (
                            <span className="text-green-600 text-[10px] md:text-xs font-medium">
                                {t('savings')}: CHF {campaign.bundleInfo.savings.toFixed(2)}
                            </span>
                        )}
                    </div>

                    {/* Add to cart button */}
                    <button
                        onClick={handleConfirm}
                        disabled={isAdding}
                        className="flex justify-center items-center space-x-2 p-3 rounded-full bg-light-brown/30 px-4 md:px-6 min-w-[150px]"
                    >
                        <span className="text-black text-sm md:text-base">
                            {isAdding ? tCart('adding') : t('addToCart')}
                        </span>
                    </button>
                </div>
            </div>
        </>
    );
}

// Sub-component for each product in the bundle
function BundleProductSection({
    productName,
    productImage,
    productDescription,
    defaultMaterials,
    availableMaterials,
    selectedMaterials,
    note,
    onMaterialToggle,
    onNoteChange,
    isMobile,
    isLast
}: {
    productName: string;
    productImage: string;
    productDescription: string;
    defaultMaterials: MaterialResponseForUser[];
    availableMaterials: MaterialResponseForUser[];
    selectedMaterials: number[];
    note: string;
    onMaterialToggle: (materialId: number) => void;
    onNoteChange: (note: string) => void;
    isMobile: boolean;
    isLast: boolean;
}) {
    const tCart = useTranslations('addToCart');
    const [isNoteOpen, setIsNoteOpen] = useState(false);

    return (
        <div className={`pb-4 ${!isLast ? 'border-b border-gray-200' : ''}`}>
            {/* Product header */}
            <div className="flex items-center gap-3 mb-2">
                {productImage && (
                    <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <Image
                            src={productImage}
                            alt={productName}
                            fill
                            className="object-cover"
                            sizes="56px"
                        />
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-black text-sm md:text-base truncate">
                        {productName}
                    </h4>
                    {defaultMaterials.length > 0 && (
                        <p className="text-gray-500 text-xs truncate">
                            {tCart('ingredients')}: {defaultMaterials.map(m => m.name).join(', ')}
                        </p>
                    )}
                </div>
            </div>

            {/* Extras section */}
            {availableMaterials.length > 0 && (
                <div className="ml-2 md:ml-4">
                    <div className="flex justify-between items-center bg-light-brown/20 p-1.5 px-2 rounded mb-2">
                        <h5 className="font-semibold text-black text-xs md:text-sm">
                            {tCart('yourExtras')}
                        </h5>
                        <span className="text-white bg-black p-0.5 px-1.5 rounded text-[10px]">
                            {tCart('optional')}
                        </span>
                    </div>

                    <div className={`flex flex-col gap-2 overflow-y-auto px-2 ${
                        isMobile ? 'max-h-28' : 'max-h-[150px]'
                    } custom-scrollbar`}>
                        {availableMaterials.map(material => (
                            <div
                                key={material.id}
                                className="flex justify-between items-center text-gray-600 text-sm"
                            >
                                <div className="flex items-center gap-1 md:gap-2">
                                    <input
                                        id={`bundle-mat-${productName}-${material.id}`}
                                        checked={selectedMaterials.includes(material.id)}
                                        type="checkbox"
                                        onChange={() => onMaterialToggle(material.id)}
                                        className={isMobile ? 'w-4 h-4' : 'w-5 h-5'}
                                    />
                                    <label
                                        htmlFor={`bundle-mat-${productName}-${material.id}`}
                                        className="text-black text-xs md:text-sm cursor-pointer"
                                    >
                                        {tCart('with')}{' '}
                                        {defaultMaterials.some(m => m.id === material.id)
                                            ? tCart('extra') + ' '
                                            : ''}
                                        {material.name}
                                    </label>
                                </div>
                                <p className="text-gray-800 text-xs md:text-sm">
                                    + {material.currentPrice} CHF
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Note section */}
            <div className="ml-2 md:ml-4 mt-2">
                <button
                    className="text-burnt-umber hover:text-burnt-umber-hover font-medium transition-colors text-left"
                    onClick={() => setIsNoteOpen(!isNoteOpen)}
                >
                    <span className="text-xs md:text-sm">{tCart('addNote')}</span>
                    {note && note.trim() && (
                        <span className="text-xs italic text-gray-500 ml-1">
                            ({tCart('noteAdded')})
                        </span>
                    )}
                </button>

                {isNoteOpen && (
                    <div className="mt-1">
                        <textarea
                            value={note}
                            onChange={(e) => onNoteChange(e.target.value)}
                            placeholder={tCart('notePlaceholder')}
                            className="w-full min-h-8 p-2 border border-gray-300 rounded-md text-xs resize-none"
                            rows={2}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
