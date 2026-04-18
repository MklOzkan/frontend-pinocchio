import { useCart } from '@/contexts/CartContext';
import { MaterialInBasket } from '@/types/cart-types';
import { ProductResponseForUser } from '@/types/category-product-types';
import React, { useEffect, useState, useMemo } from 'react';
import { GoDotFill } from 'react-icons/go';
import { IoCloseCircleOutline } from 'react-icons/io5';
import { useTranslations } from 'next-intl';
import { useScreenSize } from '@/hooks/useScreenSize';
import { useCampaignContext } from '@/contexts/CampaignContext';

interface AddProductCardProps {
    product: ProductResponseForUser;
    isOpen: boolean;
    onToggleSidebar: () => void;
}

export default function AddProductCard({
    product,
    isOpen,
    onToggleSidebar
}: AddProductCardProps) {
    const t = useTranslations('addToCart');
    const tCampaign = useTranslations('campaign');
    const { isMobile } = useScreenSize({ mobile: 640 });
    const { addToCart } = useCart();
    const { getCampaignForProduct } = useCampaignContext();
    const [isAdding, setIsAdding] = useState(false);
    const [selectedMaterials, setSelectedMaterials] = useState<number[]>([]);
    const [note, setNote] = useState<string>('');
    const [isNoteEditing, setIsNoteEditing] = useState<boolean>(false);

    // Campaign info for this product (discount applies ONLY to base product, NOT extras)
    const campaignInfo = useMemo(
        () => (product?.id ? getCampaignForProduct(product.id) : null),
        [product?.id, getCampaignForProduct]
    );

    // Effective base price: campaign price if available, otherwise original price
    const effectiveProductPrice = campaignInfo
        ? campaignInfo.campaignPrice
        : product?.price || 0;

    const [totalPrice, setTotalPrice] = useState(effectiveProductPrice);
    const [basePrice, setBasePrice] = useState(effectiveProductPrice);
    const [item, setItem] = useState<{
        id: number;
        quantity: number;
        selectedMaterials: number[];
    }>({
        id: product?.id || 0,
        quantity: 1,
        selectedMaterials: []
    });

    useEffect(() => {
        setItem({
            id: product?.id || 0,
            quantity: 1,
            selectedMaterials: []
        });
        setNote('');
        setSelectedMaterials([]);
        setIsNoteEditing(false);
    }, [product]);

    useEffect(() => {
        setItem((prevItem) => ({
            ...prevItem,
            selectedMaterials: selectedMaterials
        }));
    }, [selectedMaterials]);

    useEffect(() => {
        let extrasPrice: number = 0;
        if (product?.category?.availableMaterials?.length > 0) {
            extrasPrice = selectedMaterials.reduce(
                (total: number, materialId) => {
                    const material = product.category!.availableMaterials.find(
                        (m) => m.id === materialId
                    );
                    const materialPrice = material ? material.currentPrice : 0;
                    return total + materialPrice;
                },
                0
            );
        }

        // Discount applies ONLY to base product price, NOT to extras
        const productBasePrice: number = effectiveProductPrice;
        const currentBasePrice = Number(productBasePrice) + Number(extrasPrice);
        const total = currentBasePrice * (item.quantity || 1);
        setTotalPrice(total);
        setBasePrice(currentBasePrice);
    }, [item.quantity, selectedMaterials, product, effectiveProductPrice]);

    const handleMaterialSelect = (materialId: number) => {
        if (selectedMaterials.includes(materialId)) {
            setSelectedMaterials(
                selectedMaterials.filter((id) => id !== materialId)
            );
        } else {
            setSelectedMaterials([...selectedMaterials, materialId]);
        }
    };

    const resetState = () => {
        setSelectedMaterials([]);
        setNote('');
        setIsNoteEditing(false);
        setItem({
            id: product?.id || 0,
            quantity: 1,
            selectedMaterials: []
        });
    };

    const handleClose = () => {
        resetState();
        onToggleSidebar();
    };

    const handleAddToCart = async () => {
        setIsAdding(true);
        const materials =
            product?.category?.availableMaterials.filter((m) =>
                item.selectedMaterials.includes(m.id)
            ) || [];

        const materialsForCart: MaterialInBasket[] =
            materials && materials.length > 0
                ? materials.map((material) => {
                      return {
                          id: material.id,
                          name: material.name,
                          pricePerUnit: material.currentPrice,
                          isAvailable: true,
                          type: 'ADDABLE'
                      };
                  })
                : [];

        try {
            addToCart({
                productId: product?.id || 0,
                name: product?.name || 'Unknown Product',
                price: basePrice || 0,
                basePrice: basePrice || 0,
                quantity: item.quantity || 1,
                materialsIds: item.selectedMaterials || [],
                image: product?.image,
                description: product?.description,
                categoryId: product?.category?.id,
                note: note || '',
                materials: materialsForCart || []
            });
        } finally {
            setIsAdding(false);
            resetState();
            onToggleSidebar();
        }
    };

    const handleQuantityChange = (newQuantity: number) => {
        if (newQuantity < 1) return;
        setItem((prevItem) => ({
            ...prevItem,
            quantity: newQuantity
        }));
    };

    const availableMaterials = product?.category?.availableMaterials || [];

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop - only for desktop */}
            {!isMobile && (
                <div
                    className="fixed inset-0 bg-black/20 z-100 transition-opacity duration-300"
                    onClick={handleClose}
                />
            )}

            {/* Modal/Fullscreen Container */}
            <div
                className={`fixed z-110 bg-white transform transition-transform duration-300 flex flex-col ${
                    isMobile
                        ? 'inset-0 px-2 py-4 min-h-[100dvh]'
                        : 'mx-auto left-0 right-0 top-[10%] max-w-lg max-h-[85vh] rounded-lg min-h-[50vh] shadow-lg'
                }`}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 bg-white shadow-lg rounded-t-lg flex-shrink-0">
                    <h2 className="text-black text-md md:text-xl font-semibold md:font-bold">
                        {product?.name}
                    </h2>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                        aria-label="Close Add to Cart"
                        title={t('close')}
                    >
                        <IoCloseCircleOutline
                            size={isMobile ? 26 : 30}
                            color="black"
                        />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 px-4 py-2">
                    {campaignInfo ? (
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-gray-400 line-through text-sm md:text-base">
                                CHF{' '}
                                {Number(campaignInfo.originalPrice).toFixed(2)}
                            </span>
                            <span className="text-light-brown font-bold text-sm md:text-lg">
                                CHF{' '}
                                {Number(campaignInfo.campaignPrice).toFixed(2)}
                            </span>
                            {campaignInfo.discountRate && (
                                <span className="bg-orange-500 text-white text-[10px] md:text-xs font-semibold px-1.5 py-0.5 rounded-full">
                                    -{campaignInfo.discountRate}%{' '}
                                    {tCampaign('off')}
                                </span>
                            )}
                        </div>
                    ) : (
                        <p className="text-black font-medium text-sm md:text-lg">
                            CHF {product?.price}
                        </p>
                    )}

                    {product?.defaultMaterials &&
                        product?.defaultMaterials.length > 0 && (
                            <div className="flex flex-col justify-start items-center my-4 md:my-8">
                                <div className="flex justify-start w-full items-center gap-3 md:gap-5">
                                    <h3 className="font-bold text-black text-sm md:text-lg">
                                        {t('ingredients')}:
                                    </h3>
                                    <p className="text-gray-800 text-xs md:text-sm">
                                        {product.defaultMaterials
                                            .map((mat) => mat.name)
                                            .join(', ')}
                                    </p>
                                </div>

                                {product.description && (
                                    <div className="flex justify-start items-center w-full gap-3 md:gap-5 mt-2">
                                        <h3 className="font-bold text-black text-sm md:text-lg">
                                            {t('description')}:
                                        </h3>
                                        <p className="text-gray-800 text-xs md:text-sm">
                                            {product.description}
                                        </p>
                                    </div>
                                )}

                                {selectedMaterials.length > 0 && (
                                    <div className="flex justify-start items-center w-full gap-3 md:gap-5 mt-2">
                                        <h3 className="font-bold text-black text-sm md:text-lg">
                                            {t('extras')}:
                                        </h3>
                                        <div className="flex justify-start gap-2 flex-wrap">
                                            {product.category?.availableMaterials
                                                .filter((material) =>
                                                    selectedMaterials.includes(
                                                        material.id
                                                    )
                                                )
                                                .map((material) => (
                                                    <span
                                                        key={material.id}
                                                        className="text-gray-600 text-xs md:text-sm"
                                                    >
                                                        {material.name}
                                                    </span>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                    {/* Note Section */}
                    <div className="flex flex-col gap-3 w-full mt-3 md:mt-5 px-1">
                        <button
                            className="text-burnt-umber hover:text-burnt-umber-hover font-medium transition-colors text-left"
                            onClick={() => setIsNoteEditing(true)}
                        >
                            <span className="text-xs md:text-sm">
                                {t('addNote')}
                            </span>
                            {note && note.trim() && (
                                <span className="text-sm ml-2">
                                    <GoDotFill className="inline text-green-600" />
                                    <span className="text-xs italic text-gray-500">
                                        {' '}
                                        ({t('noteAdded')})
                                    </span>
                                </span>
                            )}
                        </button>

                        {isNoteEditing && (
                            <div className="mt-2">
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder={t('notePlaceholder')}
                                    className="w-full min-h-10 p-2 border border-gray-300 rounded-md text-sm resize-none"
                                    rows={3}
                                />
                                <div className="flex gap-2 mt-2">
                                    <button
                                        onClick={() => setIsNoteEditing(false)}
                                        className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                                    >
                                        {t('save')}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setNote('');
                                            setIsNoteEditing(false);
                                        }}
                                        className="px-3 py-1 bg-gray-400 text-white text-xs rounded hover:bg-gray-500 transition-colors"
                                    >
                                        {t('cancel')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Extras Section */}
                {availableMaterials.length > 0 && (
                    <div>
                        <div className="flex justify-between items-center bg-light-brown/30 p-2">
                            <h3 className="font-bold text-black text-sm md:text-lg">
                                {t('yourExtras')}
                            </h3>
                            <span className="text-white bg-black p-1 rounded text-xs">
                                {t('optional')}
                            </span>
                        </div>

                        {isMobile && availableMaterials.length > 0 && (
                            <div className="px-4 py-2">
                                <p className="text-gray-600 text-xs">
                                    {t('selectFromIngredients', {
                                        count: availableMaterials.length
                                    })}
                                </p>
                            </div>
                        )}

                        {availableMaterials.length > 0 && (
                            <div
                                className={`flex flex-col gap-3 overflow-y-auto my-2 md:my-4 px-2 md:px-4 ${
                                    isMobile
                                        ? 'max-h-35 border-b-2 border-gray-200 shadow-lg py-4'
                                        : 'max-h-[200px] custom-scrollbar'
                                }`}
                            >
                                {availableMaterials.map((material) => (
                                    <div
                                        key={material.id}
                                        className="flex justify-between items-center text-gray-600 text-sm"
                                    >
                                        <div className="flex items-center gap-1 md:gap-2">
                                            <input
                                                id={`material-${material.id}`}
                                                checked={selectedMaterials.includes(
                                                    material.id
                                                )}
                                                type="checkbox"
                                                onChange={() =>
                                                    handleMaterialSelect(
                                                        material.id
                                                    )
                                                }
                                                className={
                                                    isMobile
                                                        ? 'w-4 h-4'
                                                        : 'w-6 h-6'
                                                }
                                            />
                                            <label
                                                htmlFor={`material-${material.id}`}
                                                className="text-black text-sm md:text-lg cursor-pointer"
                                            >
                                                {t('with')}{' '}
                                                {product?.defaultMaterials.some(
                                                    (m) => m.id === material.id
                                                )
                                                    ? t('extra') + ' '
                                                    : ''}
                                                {material.name}
                                            </label>
                                        </div>
                                        <p className="text-gray-800 text-xs md:text-base">
                                            + {material.currentPrice} CHF
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Footer */}
                <div className="flex justify-between items-center p-4 gap-4 bg-white border-t border-gray-200 rounded-b-lg flex-shrink-0">
                    <div className="flex items-center space-x-2 p-2 rounded-full bg-light-brown/30">
                        <button
                            onClick={() =>
                                handleQuantityChange(item.quantity - 1)
                            }
                            className={`rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700 ${
                                isMobile ? 'w-6 h-6 text-sm' : 'w-8 h-8'
                            }`}
                        >
                            -
                        </button>
                        <span className="w-8 text-center font-medium text-black">
                            {item.quantity}
                        </span>
                        <button
                            onClick={() =>
                                handleQuantityChange(item.quantity + 1)
                            }
                            className={`rounded-full bg-white border-b border-gray-600 flex items-center justify-center hover:bg-gray-50 text-gray-700 ${
                                isMobile ? 'w-6 h-6 text-sm' : 'w-8 h-8'
                            }`}
                        >
                            +
                        </button>
                    </div>

                    <button
                        onClick={handleAddToCart}
                        disabled={isAdding}
                        className="flex justify-between items-center space-x-2 p-3 rounded-full bg-light-brown/30 w-full px-4 md:px-6"
                    >
                        <span className="text-black text-sm md:text-base">
                            {isAdding ? t('adding') : t('addToBasketButton')}
                        </span>
                        <span className="text-black text-sm md:text-base">
                            CHF {Number(totalPrice).toFixed(2)}
                        </span>
                    </button>
                </div>
            </div>
        </>
    );
}
