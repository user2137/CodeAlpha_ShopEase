import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem } from '../types/cart';
import type { Product } from '../types/product';
import { useAuth } from './useAuth';
import {
  CartContext,
  FREE_SHIPPING_THRESHOLD,
  MAX_ITEM_QUANTITY,
  STANDARD_SHIPPING_FEE,
} from './useCart';

const CART_STORAGE_KEY = 'shopease_cart';

function sanitizeQuantity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  const floored = Math.floor(value);
  if (floored < 1) return 0;
  return Math.min(floored, MAX_ITEM_QUANTITY);
}

function loadStoredCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        Boolean(entry.product) &&
        typeof entry.product.id === 'string' &&
        typeof entry.product.price === 'number' &&
        sanitizeQuantity(entry.quantity) >= 1
    ).map((entry) => ({
      product: entry.product,
      quantity: sanitizeQuantity(entry.quantity),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const prevUserUidRef = useRef<string | null>(null);
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartAlert, setCartAlert] = useState<string | null>(null);
  const alertTimerRef = useRef<number | null>(null);

  // Clear cart on logout so a previous user's cart is never visible on a shared device
  useEffect(() => {
    const prevUid = prevUserUidRef.current;
    const currentUid = user?.uid ?? null;

    if (prevUid !== null && currentUid === null) {
      setItems([]);
      setIsCartOpen(false);
      setCartAlert(null);
      try {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }

    prevUserUidRef.current = currentUid;
  }, [user]);

  const dismissCartAlert = useCallback(() => {
    setCartAlert(null);
    if (alertTimerRef.current !== null) {
      window.clearTimeout(alertTimerRef.current);
      alertTimerRef.current = null;
    }
  }, []);

  const showCartAlert = useCallback((message: string) => {
    setCartAlert(message);
    if (alertTimerRef.current !== null) {
      window.clearTimeout(alertTimerRef.current);
    }
    alertTimerRef.current = window.setTimeout(() => {
      setCartAlert(null);
      alertTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    const validQty = sanitizeQuantity(quantity);
    if (validQty < 1) return;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex === -1) {
        return [...prev, { product, quantity: validQty }];
      }

      return prev.map((item, idx) =>
        idx === existingIndex
          ? {
              ...item,
              product,
              quantity: Math.min(item.quantity + validQty, MAX_ITEM_QUANTITY),
            }
          : item
      );
    });

    showCartAlert(`${product.name} added to cart`);
  }, [showCartAlert]);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) return;
    const floored = Math.floor(quantity);

    if (floored <= 0) {
      setItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }

    const clamped = Math.min(floored, MAX_ITEM_QUANTITY);
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: clamped } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const { itemCount, subtotal, shippingFee, total } = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const sub = Number(
      items
        .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
        .toFixed(2)
    );
    const shipping =
      sub === 0 || sub >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const grandTotal = Number((sub + shipping).toFixed(2));

    return {
      itemCount: count,
      subtotal: sub,
      shippingFee: shipping,
      total: grandTotal,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shippingFee,
        total,
        isCartOpen,
        cartAlert,
        dismissCartAlert,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
