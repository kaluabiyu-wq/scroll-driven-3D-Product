import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { PRODUCTS } from '../src/config/products.ts';

function readGlb(bytes) {
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2) {
    throw new Error('Not a GLB v2 file');
  }
  if (bytes.readUInt32LE(8) !== bytes.length) {
    throw new Error('GLB declared length does not match file size');
  }
  const length = bytes.readUInt32LE(12);
  if (bytes.readUInt32LE(16) !== 0x4e4f534a) {
    throw new Error('The first GLB chunk is not JSON');
  }
  return JSON.parse(bytes.toString('utf8', 20, 20 + length).trim());
}

let failed = false;
for (const product of PRODUCTS) {
  const required = new Set([
    ...(product.explodeParts ?? []).map((part) => part.name),
    ...product.hotspots.filter((hotspot) => hotspot.meshNode !== false).map((hotspot) => hotspot.id),
  ]);
  for (const modelPath of [product.model, product.mobileModel].filter(Boolean)) {
    const candidate = basename(modelPath);
    try {
      const bytes = await readFile(resolve('public/models', candidate));
      const document = readGlb(bytes);
      const names = new Set((document.nodes ?? []).map((node) => node.name).filter(Boolean));
      const missing = [...required].filter((name) => !names.has(name));
      if (missing.length) {
        failed = true;
        console.error(`${candidate}: missing required model nodes: ${missing.join(', ')}`);
      } else {
        console.log(`${candidate}: validated ${required.size} product-configured nodes`);
      }
    } catch (error) {
      failed = true;
      console.error(`${candidate}: ${error.message}`);
    }
  }
}
if (failed) process.exitCode = 1;
