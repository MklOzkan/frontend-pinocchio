'use client';

import React, {
    createContext,
    useContext,
    useReducer,
    useEffect,
    useCallback,
    useState,
    useRef
} from 'react';
import {
    CartItem,
    CartState,
    CartContextType,
    CartItemResponse,
    CartStateResponse,
    BundleAddItem
} from '@/types/cart-types';
import { useBasket } from '@/hooks/useBasket';
import { basketService } from '@/services/basketService';
import { campaignService } from '@/services/campaignService';
import { BasketResponseDto, CreateBasket } from '@/types/basket-types';
import { useLocale } from 'next-intl';
import { useAppAuth } from '@/hooks/useAppAuth';

type CartAction =
    | { type: 'ADD_TO_DB'; payload: CartItem }
    | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'id'> }
    | {
          type: 'ADD_BUNDLE';
          payload: {
              campaignId: number;
              bundlePrice: number;
              originalTotal: number;
              items: BundleAddItem[];
          };
      }
    | { type: 'REMOVE_ITEM'; payload: string }
    | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
    | { type: 'UPDATE_NOTE'; payload: { id: string; note: string } }
    | { type: 'CLEAR_CART' }
    | { type: 'LOAD_CART'; payload: CartItem[] };

const initialState: CartState = {
    items: [],
    total: 0,
    itemCount: 0
};

/**
 * Bundle duplicate detection: aynı kampanya + aynı ürünler + aynı materials + aynı notlar
 */
function findMatchingLocalBundleGroup(
    items: CartItem[],
    campaignId: number,
    newBundleItems: BundleAddItem[]
): string | null {
    // campaignId'ye sahip bundle item'larını bundleGroupId'ye göre grupla
    const groups = new Map<string, CartItem[]>();
    for (const item of items) {
        if (item.campaignId === campaignId && item.bundleGroupId) {
            if (!groups.has(item.bundleGroupId)) {
                groups.set(item.bundleGroupId, []);
            }
            groups.get(item.bundleGroupId)!.push(item);
        }
    }

    const sortedNew = [...newBundleItems].sort(
        (a, b) => a.productId - b.productId
    );

    for (const [groupId, groupItems] of groups) {
        if (groupItems.length !== newBundleItems.length) continue;

        const sortedExisting = [...groupItems].sort(
            (a, b) => a.productId - b.productId
        );

        let allMatch = true;
        for (let i = 0; i < sortedNew.length; i++) {
            const newItem = sortedNew[i];
            const existingItem = sortedExisting[i];

            if (newItem.productId !== existingItem.productId) {
                allMatch = false;
                break;
            }

            const newMats = [...(newItem.materialsIds || [])].sort();
            const existingMats = [...(existingItem.materialsIds || [])].sort();
            if (
                newMats.length !== existingMats.length ||
                !newMats.every((id, idx) => id === existingMats[idx])
            ) {
                allMatch = false;
                break;
            }

            const newNote = (newItem.note || '').trim();
            const existingNote = (existingItem.note || '').trim();
            if (newNote !== existingNote) {
                allMatch = false;
                break;
            }
        }

        if (allMatch) return groupId;
    }

    return null;
}

function cartReducer(state: CartState, action: CartAction): CartState {
    let newItems: CartItem[];

    switch (action.type) {
        case 'ADD_ITEM':
            const existingItemIndex = state.items.findIndex(
                (item) => item.productId === action.payload.productId
            );

            const hasSameMaterials =
                existingItemIndex > -1 &&
                JSON.stringify(
                    state.items[existingItemIndex].materialsIds?.sort()
                ) === JSON.stringify(action.payload.materialsIds?.sort());
            let hasBothNote: boolean = false;
            if (existingItemIndex > -1 && hasSameMaterials) {
                if (
                    state.items[existingItemIndex].note ||
                    action.payload.note
                ) {
                    hasBothNote = true;
                }
            }
            if (existingItemIndex > -1 && hasSameMaterials && !hasBothNote) {
                newItems = state.items.map((item, index) =>
                    index === existingItemIndex
                        ? {
                              ...item,
                              price:
                                  Number(item.price) *
                                  Number(
                                      item.quantity +
                                          (action.payload.quantity || 1)
                                  ),
                              quantity:
                                  item.quantity +
                                  (action.payload.quantity || 1),
                              materialsIds:
                                  action.payload.materialsIds ??
                                  item.materialsIds
                          }
                        : item
                );
            } else {
                newItems = [
                    ...state.items,
                    {
                        ...action.payload,
                        id: `${action.payload.productId}-${Date.now()}`,
                        price:
                            Number(action.payload.price) *
                                Number(action.payload.quantity) || 0,
                        basePrice: action.payload.basePrice || 0,
                        quantity: action.payload?.quantity || 1,
                        note: action.payload.note || ''
                    }
                ];
            }
            break;

        case 'ADD_BUNDLE': {
            const {
                campaignId,
                bundlePrice,
                originalTotal,
                items: bundleItems
            } = action.payload;

            // Aynı kampanya + aynı ürünler + aynı ekstralar + aynı notlar → quantity artır
            const matchingGroupId = findMatchingLocalBundleGroup(
                state.items,
                campaignId,
                bundleItems
            );

            if (matchingGroupId) {
                // Mevcut bundle grubunun quantity'sini artır
                newItems = state.items.map((item) =>
                    item.bundleGroupId === matchingGroupId
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                // Yeni bundle group oluştur
                const newGroupId = crypto.randomUUID();
                const itemCount = bundleItems.length;
                // Bundle fiyatını item'lara dağıt (display için)
                const pricePerItem = bundlePrice / itemCount;

                const newBundleCartItems: CartItem[] = bundleItems.map(
                    (item, idx) => ({
                        id: `bundle-${campaignId}-${newGroupId}-${idx}`,
                        productId: item.productId,
                        name: item.name,
                        price: pricePerItem,
                        basePrice: pricePerItem,
                        quantity: 1,
                        image: item.image,
                        description: item.description,
                        note: item.note || '',
                        materialsIds: item.materialsIds,
                        materials: item.materials,
                        campaignId,
                        bundleGroupId: newGroupId
                    })
                );

                newItems = [...state.items, ...newBundleCartItems];
            }
            break;
        }

        case 'REMOVE_ITEM':
            // Bundle item siliniyorsa tüm grubu sil
            const itemToRemove = state.items.find(
                (item) => item.id === action.payload
            );
            if (itemToRemove?.bundleGroupId) {
                newItems = state.items.filter(
                    (item) => item.bundleGroupId !== itemToRemove.bundleGroupId
                );
            } else {
                newItems = state.items.filter(
                    (item) => item.id !== action.payload
                );
            }
            break;

        case 'UPDATE_QUANTITY':
            if (action.payload.quantity <= 0) {
                // Bundle item ise tüm grubu sil
                const qtyItem = state.items.find(
                    (item) => item.id === action.payload.id
                );
                if (qtyItem?.bundleGroupId) {
                    newItems = state.items.filter(
                        (item) => item.bundleGroupId !== qtyItem.bundleGroupId
                    );
                } else {
                    newItems = state.items.filter(
                        (item) => item.id !== action.payload.id
                    );
                }
            } else {
                // Bundle item ise tüm grubun quantity'sini güncelle
                const updateItem = state.items.find(
                    (item) => item.id === action.payload.id
                );
                if (updateItem?.bundleGroupId) {
                    newItems = state.items.map((item) =>
                        item.bundleGroupId === updateItem.bundleGroupId
                            ? { ...item, quantity: action.payload.quantity }
                            : item
                    );
                } else {
                    newItems = state.items.map((item) =>
                        item.id === action.payload.id
                            ? {
                                  ...item,
                                  price:
                                      item.basePrice * action.payload.quantity,
                                  quantity: action.payload.quantity
                              }
                            : item
                    );
                }
            }
            break;

        case 'UPDATE_NOTE':
            newItems = state.items.map((item) =>
                item.id === action.payload.id
                    ? { ...item, note: action.payload.note }
                    : item
            );
            break;

        case 'CLEAR_CART':
            newItems = [];
            break;

        case 'LOAD_CART':
            newItems = action.payload;
            break;

        default:
            return state;
    }

    const total = newItems.reduce((sum, item) => sum + item.price, 0);
    const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
        items: newItems,
        total,
        itemCount
    };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, dispatch] = useReducer(cartReducer, initialState);
    const [cartResponse, setCartResponse] = useState<CartStateResponse | null>(
        null
    );
    const [isLoadingCart, setIsLoadingCart] = useState(false);
    const [hasLoadedFromDB, setHasLoadedFromDB] = useState(false);
    const {
        accessToken,
        customerId,
        hasFreshAccessToken,
        isAuthenticated,
        status
    } = useAppAuth();
    const userId =
        typeof customerId === 'number' ? Number(customerId) : undefined;
    const isLoggedIn =
        isAuthenticated && hasFreshAccessToken && !!accessToken && !!userId;

    const prevIsLoggedInRef = useRef<boolean>(isLoggedIn);

    const locale = useLocale();

    const {
        baskets,
        isFetchBasketsLoading,
        createBasket,
        clearBasket: clearDatabaseBasket,
        deleteBasketItem,
        isDeleteBasketItemSuccess,
        isCreateBasketSuccess,
        refetchBaskets,
        updateBasketNote,
        isUpdateBasketNoteSuccess,
        updateBasketQuantity,
        isUpdateBasketQuantitySuccess,
        addCampaignToBasket: addCampaignMutation
    } = useBasket(userId);

    // Convert BasketResponseDto to CartItem
    const convertBasketToCartItem = useCallback(
        (basket: BasketResponseDto): CartItemResponse => {
            const basePrice =
                Number(basket.product.price) +
                Number(
                    basket.materials.reduce(
                        (sum, mat) => sum + mat.pricePerUnit,
                        0
                    )
                );
            return {
                id: basket.id.toString(),
                productId: basket.product.id,
                name: basket.product.name,
                price: basket.totalPrice,
                basePrice: basePrice,
                quantity: basket.quantity,
                image: '',
                note: basket.note || '',
                description: basket.product.description,
                materials: basket.materials || []
            };
        },
        []
    );

    const syncLocalStorageToDatabase = useCallback(
        async (cartItems: CartItem[]): Promise<boolean> => {
            // Guard: do NOT sync if userId is not available yet
            console.log(
                'in syncLocalStorageToDB before authentication control'
            );
            if (!isLoggedIn || !accessToken) {
                return false;
            }
            try {
                // Bundle item'ları ayır
                const bundleItems = cartItems.filter(
                    (item) => item.campaignId && item.bundleGroupId
                );
                const regularItems = cartItems.filter(
                    (item) => !item.campaignId || !item.bundleGroupId
                );

                if (userId === undefined) {
                    console.error(
                        'User ID is undefined. Cannot sync cart to database.'
                    );
                    return false;
                }

                console.log('try to add local to db');
                // Regular item'ları sync et
                if (regularItems.length > 0) {
                    const basketsData: CreateBasket[] = regularItems.map(
                        (item) => ({
                            userId: userId,
                            productId: item.productId,
                            quantity: item.quantity,
                            note: item.note || '',
                            materialsIds: item.materialsIds || []
                        })
                    );
                    await basketService.createMultipleBaskets(
                        userId,
                        basketsData
                    );
                }

                // Bundle item'ları grupla ve her grubu ayrı ayrı sync et
                if (bundleItems.length > 0) {
                    const bundleGroups = new Map<string, CartItem[]>();
                    for (const item of bundleItems) {
                        const groupId = item.bundleGroupId!;
                        if (!bundleGroups.has(groupId)) {
                            bundleGroups.set(groupId, []);
                        }
                        bundleGroups.get(groupId)!.push(item);
                    }

                    for (const [, groupItems] of bundleGroups) {
                        const campaignId = groupItems[0].campaignId!;
                        const quantity = groupItems[0].quantity;
                        await campaignService.addCampaignToBasket({
                            campaignId,
                            userId,
                            quantity,
                            items: groupItems.map((item) => ({
                                productId: item.productId,
                                materialsIds: item.materialsIds || [],
                                note: item.note || ''
                            }))
                        });
                    }
                }

                // Refetch baskets so cart state reflects DB
                await refetchBaskets();
                return true;
            } catch (error) {
                console.error('Error syncing to database:', error);
                return false;
            }
        },
        [accessToken, isLoggedIn, refetchBaskets, userId]
    );

    useEffect(() => {
        const items = baskets ? baskets.map(convertBasketToCartItem) : [];
        const total = items.reduce((sum, item) => sum + item.price, 0);
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
        setCartResponse({ items, total, itemCount });
    }, [baskets, convertBasketToCartItem]);

    // Load cart based on authentication state
    useEffect(() => {
        const loadCart = async () => {
            setIsLoadingCart(true);

            if (isLoggedIn && !hasLoadedFromDB) {
                // User is logged in - load from database
                if (baskets && baskets.length > 0) {
                    const cartItems = baskets.map(convertBasketToCartItem);
                    dispatch({ type: 'LOAD_CART', payload: cartItems });
                    setHasLoadedFromDB(true);

                    // Clear localStorage after loading from DB
                    localStorage.removeItem('cart');
                } else if (!isFetchBasketsLoading) {
                    // No baskets in DB, check if there are items in localStorage to sync
                    const savedCart = localStorage.getItem('cart');
                    if (savedCart) {
                        try {
                            const cartItems = JSON.parse(savedCart);
                            if (cartItems.length > 0) {
                                // Sync localStorage items to database
                                // Returns false if userId isn't ready yet — preserves localStorage
                                const synced =
                                    await syncLocalStorageToDatabase(cartItems);
                                if (synced) {
                                    localStorage.removeItem('cart');
                                    setHasLoadedFromDB(true);
                                }
                                // If not synced, hasLoadedFromDB stays false
                                // so the effect will retry when userId becomes available
                            } else {
                                localStorage.removeItem('cart');
                                setHasLoadedFromDB(true);
                            }
                        } catch (error) {
                            console.error(
                                'Error syncing localStorage to database:',
                                error
                            );
                            setHasLoadedFromDB(true);
                        }
                    } else {
                        // No localStorage data to sync
                        setHasLoadedFromDB(true);
                    }
                }
            } else if (!isLoggedIn) {
                // User is not logged in - load from localStorage
                const savedCart = localStorage.getItem('cart');
                if (savedCart) {
                    try {
                        const cartItems = JSON.parse(savedCart);
                        dispatch({ type: 'LOAD_CART', payload: cartItems });
                    } catch (error) {
                        console.error(
                            'Error loading cart from localStorage:',
                            error
                        );
                    }
                }
            }

            setIsLoadingCart(false);
        };

        loadCart();
    }, [
        isLoggedIn,
        userId,
        baskets,
        isFetchBasketsLoading,
        hasLoadedFromDB,
        convertBasketToCartItem,
        syncLocalStorageToDatabase,
        isDeleteBasketItemSuccess,
        isUpdateBasketNoteSuccess,
        isUpdateBasketQuantitySuccess
    ]);

    // Save to localStorage only if user is not logged in
    useEffect(() => {
        if (!isLoggedIn) {
            if (cart.items.length > 0) {
                localStorage.setItem('cart', JSON.stringify(cart.items));
            } else {
                localStorage.removeItem('cart');
            }
        }
    }, [cart.items, isLoggedIn]);

    // Logout olduğunda sepeti temizle - sadece gerçek logout'ta
    useEffect(() => {
        const wasLoggedIn = prevIsLoggedInRef.current;
        const isNowLoggedIn = isLoggedIn;

        // Sadece gerçek logout olduğunda temizle (true -> false)
        if (
            wasLoggedIn === true &&
            isNowLoggedIn === false &&
            status !== 'loading'
        ) {
            dispatch({ type: 'CLEAR_CART' });
            localStorage.removeItem('cart');
            setHasLoadedFromDB(false);
        }

        // Ref'i güncelle (bir sonraki render için)
        prevIsLoggedInRef.current = isNowLoggedIn;
    }, [isLoggedIn, status]);

    // Update cart state when database operations complete successfully
    useEffect(() => {
        if (isDeleteBasketItemSuccess && isLoggedIn) {
            if (baskets) {
                const cartItems = baskets.map(convertBasketToCartItem);
                dispatch({ type: 'LOAD_CART', payload: cartItems });
            } else {
                dispatch({ type: 'CLEAR_CART' });
            }
        }
    }, [
        isDeleteBasketItemSuccess,
        isLoggedIn,
        baskets,
        convertBasketToCartItem
    ]);

    const addToCart = async (item: Omit<CartItem, 'id'>) => {
        if (isLoggedIn && userId) {
            try {
                createBasket({
                    userId: userId,
                    productId: item.productId,
                    quantity: item.quantity,
                    note: item.note || '',
                    materialsIds: item.materialsIds || []
                });
            } catch (error) {
                console.error('Error saving item to database:', error);
            }
        } else {
            dispatch({ type: 'ADD_ITEM', payload: item });
        }
    };

    const addBundleToCart = useCallback(
        (
            campaignId: number,
            bundlePrice: number,
            originalTotal: number,
            items: BundleAddItem[]
        ) => {
            if (isLoggedIn && userId) {
                // Login varsa API'ye gönder (backend duplicate detection yapar)
                addCampaignMutation({
                    campaignId,
                    userId,
                    quantity: 1,
                    items: items.map((item) => ({
                        productId: item.productId,
                        materialsIds: item.materialsIds,
                        note: item.note
                    }))
                });
            } else {
                // Login yoksa local cart'a ekle (reducer duplicate detection yapar)
                dispatch({
                    type: 'ADD_BUNDLE',
                    payload: { campaignId, bundlePrice, originalTotal, items }
                });
            }
        },
        [isLoggedIn, userId, addCampaignMutation]
    );

    const removeFromCart = async (itemId: string) => {
        if (isLoggedIn && baskets) {
            try {
                const basketItem = baskets.find(
                    (basket) => basket.id.toString() === itemId
                );

                if (basketItem) {
                    await deleteBasketItem(Number(basketItem.id));
                }
            } catch (error) {
                console.error('Error removing item from database:', error);
            }
        } else {
            dispatch({ type: 'REMOVE_ITEM', payload: itemId });
        }
    };

    const updateQuantity = async (itemId: string, quantity: number) => {
        if (isLoggedIn && userId && baskets) {
            try {
                const basketItem = baskets.find(
                    (basket) => basket.id.toString() === itemId
                );

                if (basketItem) {
                    if (quantity <= 0) {
                        deleteBasketItem(basketItem.id);
                        await refetchBaskets();
                    } else {
                        updateBasketQuantity({
                            basketId: basketItem.id,
                            quantity,
                            locale,
                            userId: Number(userId)
                        });
                        await refetchBaskets();
                    }
                }
            } catch (error) {
                console.error('Error updating quantity in database:', error);
            }
        } else {
            dispatch({
                type: 'UPDATE_QUANTITY',
                payload: { id: itemId, quantity }
            });
        }
    };

    const updateNote = (itemId: string, note: string) => {
        if (status === 'loading') return;
        if (isLoggedIn && userId) {
            updateBasketNote({
                basketId: Number(itemId),
                note,
                locale,
                userId: Number(userId)
            });
        } else {
            dispatch({
                type: 'UPDATE_NOTE',
                payload: { id: itemId, note }
            });
        }
    };

    const clearCart = async () => {
        dispatch({ type: 'CLEAR_CART' });
        localStorage.removeItem('cart');

        if (isLoggedIn && userId) {
            try {
                clearDatabaseBasket(userId);
                await refetchBaskets();
            } catch (error) {
                console.error('Error clearing database basket:', error);
            }
        }
    };

    // syncCartToDatabase is kept for API compatibility but syncing is handled
    // by the loadCart effect via syncLocalStorageToDatabase (individual createBasket calls)
    const syncCartToDatabase = useCallback(async () => {
        if (!isLoggedIn || !accessToken) return;
        const savedCart = localStorage.getItem('cart');
        if (!savedCart) return;
        console.log('i am in syncCartToDatabase');
        try {
            const cartItems = JSON.parse(savedCart);
            if (cartItems.length > 0) {
                await syncLocalStorageToDatabase(cartItems);
                localStorage.removeItem('cart');
            }
        } catch (error) {
            console.error('Error syncing cart to database:', error);
        }
    }, [accessToken, isLoggedIn, syncLocalStorageToDatabase]);

    const loadCartFromLocalStorage = () => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                const cartItems = JSON.parse(savedCart);
                dispatch({ type: 'LOAD_CART', payload: cartItems });
            } catch (error) {
                console.error('Error loading cart from localStorage:', error);
            }
        }
    };

    const value: CartContextType = {
        cart,
        cartResponse,
        addToCart,
        addBundleToCart,
        removeFromCart,
        updateQuantity,
        updateNote,
        clearCart,
        syncCartToDatabase,
        loadCartFromLocalStorage
    };

    return (
        <CartContext.Provider value={value}>{children}</CartContext.Provider>
    );
}

export function useCart(): CartContextType {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
