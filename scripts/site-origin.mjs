import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function getSiteOrigin() {
  let value = process.env.VITE_SITE_URL;
  if (!value) {
    for (const file of ['.env.production.local', '.env.production', '.env.local', '.env']) {
      try {
        const text = await readFile(resolve(file), 'utf8');
        const match = text.match(/^\s*VITE_SITE_URL\s*=\s*(.*?)\s*$/m);
        if (match) { value = match[1].replace(/^['"]|['"]$/g, ''); break; }
      } catch { /* Optional environment file. */ }
    }
  }
  return (value || 'https://example.com').trim().replace(/\/$/, '');
}
