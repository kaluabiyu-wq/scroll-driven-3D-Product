import { useProduct } from '../core/preferences/ProductContext';
import { useProductVariant } from '../core/preferences/VariantContext';
import { useCart } from '../core/preferences/CartContext';
import ResponsiveProductImage from './media/ResponsiveProductImage';

const money = (value: number, currency: string) => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
export default function StickyBuyBar() {
  const { product } = useProduct();
  const { variant } = useProductVariant();
  const cart = useCart();
  return <aside className="sticky-buy-bar" aria-label="Quick add to cart">
    <div className="sticky-buy-bar__product"><ResponsiveProductImage src={product.image} alt="" sizes="3rem" /><div><strong>{product.name}</strong><span>{variant.name}</span></div></div>
    <div className="sticky-buy-bar__price">{product.price === null ? 'Price to be confirmed' : money(product.price, product.currency)}{product.priceIsPlaceholder && <small>Illustrative placeholder</small>}</div>
    <button type="button" className="sticky-buy-bar__button" onClick={() => cart.add(product.id, variant.id)}>Add to cart <span aria-hidden="true">↗</span></button>
  </aside>;
}
