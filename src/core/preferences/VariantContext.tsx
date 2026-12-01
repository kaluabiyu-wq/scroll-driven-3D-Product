import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ProductVariant } from '../../config/variants';
import { useProduct } from './ProductContext';

type VariantContextValue = { variant: ProductVariant; setVariant: (id: string) => void };
const VariantContext = createContext<VariantContextValue | null>(null);

function readSavedVariant(productId: string, variants: ProductVariant[]) {
  try {
    // Keep the original Halo H1 preference key compatible with earlier builds.
    const key = productId === 'halo-h1' ? 'halo-product-finish' : `halo-product-finish:${productId}`;
    const saved = localStorage.getItem(key);
    return variants.some((item) => item.id === saved) ? saved! : variants[0].id;
  } catch {
    return variants[0].id;
  }
}

export function VariantProvider({ children }: { children: ReactNode }) {
  const { product } = useProduct();
  const [variantId, setVariantId] = useState(() => readSavedVariant(product.id, product.variants));
  const previousProductId = useRef(product.id);
  useEffect(() => {
    if (previousProductId.current !== product.id) {
      previousProductId.current = product.id;
      setVariantId(readSavedVariant(product.id, product.variants));
      return;
    }
    try {
      const key = product.id === 'halo-h1' ? 'halo-product-finish' : `halo-product-finish:${product.id}`;
      localStorage.setItem(key, variantId);
    } catch { /* Storage may be disabled. */ }
  }, [product.id, product.variants, variantId]);
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  const value = useMemo(() => ({ variant, setVariant: (id: string) => {
    if (product.variants.some((item) => item.id === id)) setVariantId(id);
  } }), [variant, product]);
  return <VariantContext.Provider value={value}>{children}</VariantContext.Provider>;
}

export function useProductVariant() {
  const value = useContext(VariantContext);
  if (!value) throw new Error('useProductVariant must be used inside VariantProvider');
  return value;
}
