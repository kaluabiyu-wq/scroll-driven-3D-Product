import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ASSET_BUDGETS = {
  desktop: { maxBytes: 3 * 1024 * 1024, maxTextureEdge: 2048 },
  mobile: { maxBytes: 1.5 * 1024 * 1024, maxTextureEdge: 1024 },
};

function readGlb(buffer) {
  if (buffer.length < 20 || buffer.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error('Not a valid binary glTF (.glb) file');
  }
  if (buffer.readUInt32LE(4) !== 2) throw new Error('Only GLB version 2 is supported');
  const declaredLength = buffer.readUInt32LE(8);
  if (declaredLength !== buffer.length) throw new Error('GLB header length does not match file size');

  let offset = 12;
  let document;
  let binary;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + length;
    if (end > buffer.length) throw new Error('GLB chunk extends beyond the file');
    if (type === 0x4e4f534a) document = JSON.parse(buffer.toString('utf8', start, end).trim());
    if (type === 0x004e4942) binary = buffer.subarray(start, end);
    offset = end;
  }
  if (!document) throw new Error('GLB JSON chunk is missing');
  return { document, binary };
}

function imageDimensions(bytes) {
  if (bytes.length >= 24 && bytes.toString('ascii', 1, 4) === 'PNG') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) { offset += 1; continue; }
      const marker = bytes[offset + 1];
      const length = bytes.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
      }
      if (length < 2) break;
      offset += 2 + length;
    }
  }
  return null;
}

export function validateMobileTriangleRatio(desktopTriangles, mobileTriangles, maximumRatio = 0.4) {
  if (!Number.isFinite(desktopTriangles) || desktopTriangles <= 0) return 'Desktop triangle count must be greater than zero';
  if (!Number.isFinite(mobileTriangles) || mobileTriangles < 0) return 'Mobile triangle count must be zero or greater';
  return mobileTriangles > desktopTriangles * maximumRatio
    ? `Mobile model has ${mobileTriangles.toLocaleString()} triangles; target is at most ${(desktopTriangles * maximumRatio).toLocaleString()} (40% of desktop)`
    : null;
}

export function inspectGlb(buffer, tier) {
  const budget = ASSET_BUDGETS[tier];
  if (!budget) throw new Error(`Unknown asset tier: ${tier}`);
  const { document, binary } = readGlb(buffer);
  const triangles = (document.meshes ?? []).reduce((sum, mesh) => sum + (mesh.primitives ?? []).reduce((meshSum, primitive) => {
    if (primitive.mode !== undefined && primitive.mode !== 4) return meshSum;
    const accessor = primitive.indices === undefined
      ? primitive.attributes?.POSITION
      : primitive.indices;
    const count = document.accessors?.[accessor]?.count ?? 0;
    return meshSum + Math.floor(count / 3);
  }, 0), 0);
  const textures = (document.images ?? []).map((entry, index) => {
    const view = entry.bufferView === undefined ? null : document.bufferViews?.[entry.bufferView];
    if (!view || !binary) return { index, width: null, height: null };
    const start = view.byteOffset ?? 0;
    const image = imageDimensions(binary.subarray(start, start + view.byteLength));
    return { index, width: image?.width ?? null, height: image?.height ?? null };
  });
  const violations = [];
  if (buffer.length > budget.maxBytes) violations.push(`File is ${(buffer.length / 1024 / 1024).toFixed(2)} MiB; limit is ${(budget.maxBytes / 1024 / 1024).toFixed(2)} MiB`);
  for (const texture of textures) {
    if (texture.width === null || texture.height === null) {
      violations.push(`Image ${texture.index} dimensions could not be inspected (external or unsupported image encoding)`);
    } else if (Math.max(texture.width, texture.height) > budget.maxTextureEdge) {
      violations.push(`Image ${texture.index} is ${texture.width}x${texture.height}; maximum edge is ${budget.maxTextureEdge}px`);
    }
  }
  return { bytes: buffer.length, triangles, textures, violations };
}

export const CATALOG_MODEL_DIRECTORY = 'public/models';

async function main() {
  const targets = [
    { tier: 'desktop', file: process.argv[2] ?? 'public/models/product.glb' },
    { tier: 'mobile', file: process.argv[3] ?? 'public/models/product-mobile.glb' },
  ];
  let checked = 0;
  let failed = false;
  const reports = {};
  for (const target of targets) {
    const file = resolve(target.file);
    try {
      const report = inspectGlb(await readFile(file), target.tier);
      checked += 1;
      reports[target.tier] = report;
      console.log(`${target.tier}: ${(report.bytes / 1024 / 1024).toFixed(2)} MiB, ${report.triangles.toLocaleString()} triangles, ${report.textures.length} embedded textures`);
      for (const violation of report.violations) {
        failed = true;
        console.error(`  FAIL: ${violation}`);
      }
    } catch (error) {
      if (error.code === 'ENOENT') console.log(`${target.tier}: skipped (${target.file} not supplied)`);
      else { failed = true; console.error(`${target.tier}: ${error.message}`); }
    }
  }
  // Validate every shipped catalogue model against the desktop budget as well.
  try {
    const catalogFiles = (await readdir(CATALOG_MODEL_DIRECTORY)).filter((name) => name.endsWith('.glb') && !['product.glb', 'product-mobile.glb'].includes(name));
    for (const name of catalogFiles) {
      const file = resolve(CATALOG_MODEL_DIRECTORY, name);
      const report = inspectGlb(await readFile(file), 'desktop');
      checked += 1;
      console.log(`catalog ${name}: ${(report.bytes / 1024).toFixed(1)} KiB, ${report.triangles.toLocaleString()} triangles`);
      for (const violation of report.violations) {
        failed = true;
        console.error(`  FAIL: ${violation}`);
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') { failed = true; console.error(`catalog models: ${error.message}`); }
  }

  if (reports.desktop && reports.mobile) {
    const ratioIssue = validateMobileTriangleRatio(reports.desktop.triangles, reports.mobile.triangles);
    if (ratioIssue) { failed = true; console.error(`  FAIL: ${ratioIssue}`); }
    else console.log('Mobile triangle count is within the 40% desktop target.');
  }
  if (checked === 0) console.log('No custom GLB assets supplied; the procedural demo model remains active.');
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
