import { useState } from 'react';
import { getProduct } from '../config/products';
import { useCart } from '../core/preferences/CartContext';

const money = (value: number, currency: string) => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [buyNotice, setBuyNotice] = useState(false);
  const cart = useCart();
  return <>
    <button className="cart-toggle" type="button" onClick={() => setOpen(true)} aria-label={`Open cart, ${cart.count} items`}>Cart <span>{cart.count}</span></button>
    {open && <div className="cart-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">Shopping cart</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="Close cart">×</button></header>
        {cart.lines.length === 0 ? <p className="cart-empty">Your cart is empty.</p> : <div className="cart-lines">{cart.lines.map((line) => {
          const product = getProduct(line.productId); const variant = product.variants.find((item) => item.id === line.variantId) ?? product.variants[0];
          return <article className="cart-line" key={`${line.productId}:${line.variantId}`}><img src={product.image} alt=""/><div className="cart-line__info"><strong>{product.name}</strong><small>{variant.name} · {money(product.price ?? 0, product.currency)} <em>placeholder</em></small><div className="cart-quantity"><button type="button" onClick={() => cart.setQuantity(line.productId, line.variantId, line.quantity - 1)} aria-label={`Decrease ${product.name} quantity`}>−</button><span>{line.quantity}</span><button type="button" onClick={() => cart.setQuantity(line.productId, line.variantId, line.quantity + 1)} aria-label={`Increase ${product.name} quantity`}>+</button><button type="button" onClick={() => cart.remove(line.productId, line.variantId)}>Remove</button></div></div></article>;
        })}</div>}
        <footer><div className="cart-subtotal"><span>Subtotal</span><strong>{money(cart.subtotal, 'USD')}</strong></div><small>All prices are illustrative placeholders, not confirmed selling prices. Shipping and taxes are not included.</small><button type="button" className="cart-buy" disabled={!cart.lines.length} onClick={() => setBuyNotice(true)}>Buy <span>Payment link coming soon</span></button>{buyNotice && <p className="cart-buy-notice" role="status">Checkout is not connected yet. Add your payment link to enable purchases.</p>}</footer>
      </aside>
    </div>}
  </>;
}
