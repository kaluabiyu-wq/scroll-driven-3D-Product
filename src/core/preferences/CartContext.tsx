import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getProduct } from '../../config/products';

type CartLine = { productId: string; variantId: string; quantity: number };
type CartContextValue = { lines: CartLine[]; count: number; subtotal: number; add: (productId: string, variantId: string) => void; setQuantity: (productId: string, variantId: string, quantity: number) => void; remove: (productId: string, variantId: string) => void; clear: () => void };
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const add = (productId: string, variantId: string) => setLines((old) => {
    const found = old.find((line) => line.productId === productId && line.variantId === variantId);
    return found ? old.map((line) => line === found ? { ...line, quantity: line.quantity + 1 } : line) : [...old, { productId, variantId, quantity: 1 }];
  });
  const setQuantity = (productId: string, variantId: string, quantity: number) => setLines((old) => quantity < 1 ? old.filter((line) => line.productId !== productId || line.variantId !== variantId) : old.map((line) => line.productId === productId && line.variantId === variantId ? { ...line, quantity: Math.floor(quantity) } : line));
  const remove = (productId: string, variantId: string) => setQuantity(productId, variantId, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + (getProduct(line.productId).price ?? 0) * line.quantity, 0);
  const value = useMemo(() => ({ lines, count, subtotal, add, setQuantity, remove, clear: () => setLines([]) }), [lines, count, subtotal]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const value = useContext(CartContext); if (!value) throw new Error('useCart must be used inside CartProvider'); return value; }
