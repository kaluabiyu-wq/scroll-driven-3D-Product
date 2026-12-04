import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getSiteOrigin } from './site-origin.mjs';

const source = await readFile(resolve('src/config/products.ts'), 'utf8');
const catalogue = source.split('export const PRODUCTS: ProductConfig[] = [')[1]?.split('\n];')[0] ?? '';
const starts = [...catalogue.matchAll(/id:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'/g)];
const products = starts.map((match, index) => {
  const block = catalogue.slice(match.index, starts[index + 1]?.index ?? catalogue.length);
  const description = block.match(/description:\s*'([^']+)'/)?.[1] ?? `${match[2]} product details.`;
  const image = block.match(/image:\s*'([^']+)'/)?.[1];
  const price = block.match(/price:\s*([\d.]+)/)?.[1];
  const currency = block.match(/currency:\s*'([^']+)'/)?.[1] ?? 'USD';
  const placeholder = /priceIsPlaceholder:\s*true/.test(block);
  return { id: match[1], name: match[2], description, image, price, currency, placeholder };
});
const origin = await getSiteOrigin();
let baseHtml = await readFile(resolve('dist/index.html'), 'utf8');
baseHtml = baseHtml.replaceAll('https://example.com', origin);
await writeFile(resolve('dist/index.html'), baseHtml);
const replaceMeta = (html, attr, key, content) => {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+${attr}="${escaped}"[^>]*>`, 'i');
  return html.replace(pattern, `<meta ${attr}="${key}" content="${content.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}" />`);
};
for (const product of products) {
  const url = `${origin}/products/${product.id}/`;
  const image = `${origin}${product.image ?? '/favicon.svg'}`;
  const title = `${product.name} | HALO Product Studio`;
  const description = `${product.description} Explore the product story, finish options and details.`;
  let html = baseHtml.replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'property', 'og:type', 'product');
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:image', image);
  html = replaceMeta(html, 'property', 'og:image:alt', `${product.name} product photograph`);
  html = replaceMeta(html, 'property', 'og:url', url);
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  html = replaceMeta(html, 'name', 'twitter:image', image);
  html = html.replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`);
  const schema = { '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.description, image: [image], url };
  if (product.price && !product.placeholder) schema.offers = { '@type': 'Offer', price: Number(product.price), priceCurrency: product.currency, url };
  html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`);
  const output = resolve(`dist/products/${product.id}/index.html`);
  await mkdir(resolve(`dist/products/${product.id}`), { recursive: true });
  await writeFile(output, html);
}
console.log(`Generated ${products.length} static product SEO pages${origin === 'https://example.com' ? ' (placeholder domain; set VITE_SITE_URL before deployment)' : ''}.`);
