import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getSiteOrigin } from './site-origin.mjs';

const source = await readFile(resolve('src/config/products.ts'), 'utf8');
const catalogue = source.split('export const PRODUCTS: ProductConfig[] = [')[1]?.split('\n];')[0] ?? '';
const products = [...catalogue.matchAll(/id:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'/g)].map((match) => ({ id: match[1], name: match[2] }));
if (!products.length) throw new Error('No product IDs found for sitemap generation.');
const configured = await getSiteOrigin();
const urls = [
  { loc: `${configured}/`, priority: '1.0', changefreq: 'weekly' },
  ...products.map((product) => ({ loc: `${configured}/products/${encodeURIComponent(product.id)}/`, priority: '0.8', changefreq: 'weekly' })),
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url.loc}</loc><changefreq>${url.changefreq}</changefreq><priority>${url.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve('public/sitemap.xml'), xml);
await writeFile(resolve('public/robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${configured}/sitemap.xml\n`);
console.log(`Generated sitemap.xml with ${urls.length} URLs for ${configured}${configured === 'https://example.com' ? ' (placeholder domain; set VITE_SITE_URL before deployment)' : ''}.`);
