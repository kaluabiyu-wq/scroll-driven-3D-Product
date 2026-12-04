import { PRODUCTS } from '../config/products';
import { useProduct } from '../core/preferences/ProductContext';
import ColorSwitcher from './ColorSwitcher/ColorSwitcher';
import { useCart } from '../core/preferences/CartContext';
import { useProductVariant } from '../core/preferences/VariantContext';
import ARButton from './ARButton';
import ResponsiveProductImage from './media/ResponsiveProductImage';

export default function ProductDock({ interactive = true }: { interactive?: boolean }) {
  const { product, productId, setProductId, interactionEnabled, setInteractionEnabled } = useProduct();
  const cart = useCart();
  const { variant } = useProductVariant();
  const index = PRODUCTS.findIndex((item) => item.id === productId);
  const move = (direction: number) => setProductId(PRODUCTS[(index + direction + PRODUCTS.length) % PRODUCTS.length].id);
  return (
    <aside className="product-dock" aria-label="Product explorer">
      <div className="product-dock__top">
        <span className="eyebrow">THE COLLECTION · {String(index + 1).padStart(2, '0')} / {String(PRODUCTS.length).padStart(2, '0')}</span>
        <div className="product-dock__arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Previous product">←</button>
          <button type="button" onClick={() => move(1)} aria-label="Next product">→</button>
        </div>
      </div>
      <label className="sr-only" htmlFor="product-select">Choose a product</label>
      <select id="product-select" value={productId} onChange={(event) => setProductId(event.target.value)}>
        {PRODUCTS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <div key={product.id} className="product-dock__content"><ResponsiveProductImage className="product-dock__image" src={product.image} alt={`${product.name} — supplied product photograph`} sizes="(max-width: 700px) 7rem, 10rem" loading="eager" fetchPriority="high" />
      <h2>{product.name}</h2>
      <p className="product-dock__tagline">{product.tagline}</p>
      <p className="product-dock__description">{product.description}</p>
      <div className="product-dock__price">{product.price === null ? 'Price to be confirmed' : new Intl.NumberFormat('en-US', { style: 'currency', currency: product.currency }).format(product.price)} {product.priceIsPlaceholder && <small>placeholder</small>}</div>
      {product.variants.length > 1 && <ColorSwitcher always />}
      <ARButton />
      <div className="product-dock__actions">
        <button type="button" className="product-buy magnetic-button" onClick={() => cart.add(product.id, variant.id)}>Add to cart <span>↗</span></button>
        {interactive && <button type="button" className={`product-explore magnetic-button${interactionEnabled ? ' is-active' : ''}`} onClick={() => setInteractionEnabled(!interactionEnabled)} aria-pressed={interactionEnabled}>
          {interactionEnabled ? 'Finish exploring' : 'Drag to explore'}
        </button>}
      </div>
      <p className="product-dock__feedback" aria-live="polite">{cart.count > 0 ? `${cart.count} ${cart.count === 1 ? 'item' : 'items'} in cart` : 'Cart ready · payment connection pending'}</p>
      {product.modelNote && <p className="product-dock__model-note">{product.modelNote}</p>}
      <ul className="product-specs">{product.specs.map((spec) => <li key={spec}>{spec}</li>)}</ul></div>
    </aside>
  );
}
