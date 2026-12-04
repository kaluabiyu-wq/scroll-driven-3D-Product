import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_PRODUCT_ID, getProduct } from '../../config/products';

type ProductContextValue = {
  productId: string;
  product: ReturnType<typeof getProduct>;
  setProductId: (id: string) => void;
  interactionEnabled: boolean;
  setInteractionEnabled: (enabled: boolean) => void;
};
const ProductContext = createContext<ProductContextValue | null>(null);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [productId, setProductIdState] = useState(() => {
    try { const pathProduct = window.location.pathname.match(/^\/products\/([^/]+)\/?$/)?.[1];
      const requested = pathProduct ?? new URLSearchParams(window.location.search).get('product');
      try { return getProduct(requested ?? localStorage.getItem('halo-selected-product') ?? DEFAULT_PRODUCT_ID).id; }
      catch { return DEFAULT_PRODUCT_ID; } }
    catch { return DEFAULT_PRODUCT_ID; }
  });
  const [interactionEnabled, setInteractionEnabled] = useState(false);
  const setProductId = (id: string) => {
    const next = getProduct(id).id;
    setProductIdState(next);
    setInteractionEnabled(false);
    try {
      const url = new URL(window.location.href);
      if (url.pathname === '/' || /^\/products\/[^/]+\/?$/.test(url.pathname)) {
        url.pathname = `/products/${next}/`;
        url.searchParams.delete('product');
      } else url.searchParams.set('product', next);
      window.history.replaceState({}, '', url);
    } catch { /* URL updates may be unavailable in embedded contexts. */ }
    try { localStorage.setItem('halo-selected-product', next); } catch { /* Storage may be disabled. */ }
  };
  const product = getProduct(productId);
  const value = useMemo(() => ({ productId, product, setProductId, interactionEnabled, setInteractionEnabled }), [productId, product, interactionEnabled]);
  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}
export function useProduct() {
  const value = useContext(ProductContext);
  if (!value) throw new Error('useProduct must be used inside ProductProvider');
  return value;
}
