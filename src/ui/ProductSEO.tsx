import { useEffect } from 'react';
import { useProduct } from '../core/preferences/ProductContext';

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function setLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) { element = document.createElement('link'); element.rel = rel; document.head.appendChild(element); }
  element.href = href;
}

export default function ProductSEO() {
  const { product } = useProduct();
  useEffect(() => {
    const origin = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
    const productPath = /^\/products\/[^/]+\/?$/.test(window.location.pathname);
    const queryProduct = new URLSearchParams(window.location.search).has('product');
    const canonical = productPath || queryProduct ? `${origin}/products/${encodeURIComponent(product.id)}/` : `${origin}/`;
    const image = `${origin}${product.image}`;
    const title = `${product.name} | HALO Product Studio`;
    const description = `${product.description} Explore the product story, finish options and details.`;
    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'product');
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', `${product.name} product photograph`);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image);
    setLink('canonical', canonical);

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: [image],
      url: canonical,
    };
    // Prices in this catalogue are explicitly illustrative; omit Offer until an owner-approved price exists.
    if (product.price !== null && !product.priceIsPlaceholder) {
      schema.offers = { '@type': 'Offer', price: product.price, priceCurrency: product.currency, url: canonical };
    }
    let script = document.head.querySelector<HTMLScriptElement>('script[data-product-schema="true"]');
    if (!script) { script = document.createElement('script'); script.type = 'application/ld+json'; script.dataset.productSchema = 'true'; document.head.appendChild(script); }
    script.textContent = JSON.stringify(schema);
  }, [product]);
  return null;
}
