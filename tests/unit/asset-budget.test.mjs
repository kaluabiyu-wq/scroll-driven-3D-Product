import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectGlb, ASSET_BUDGETS, validateMobileTriangleRatio } from '../../scripts/check-asset-budget.mjs';

function makeGlb(document, extraPadding = 0) {
  const json = Buffer.from(JSON.stringify(document).padEnd(JSON.stringify(document).length + extraPadding, ' '));
  const paddedLength = Math.ceil(json.length / 4) * 4;
  const jsonChunk = Buffer.alloc(paddedLength, 0x20);
  json.copy(jsonChunk);
  const totalLength = 12 + 8 + jsonChunk.length;
  const header = Buffer.alloc(12);
  header.write('glTF', 0, 'ascii');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLength, 8);
  const chunkHeader = Buffer.alloc(8);
  chunkHeader.writeUInt32LE(jsonChunk.length, 0);
  chunkHeader.writeUInt32LE(0x4e4f534a, 4);
  return Buffer.concat([header, chunkHeader, jsonChunk]);
}

const simpleDocument = {
  asset: { version: '2.0' },
  accessors: [{ count: 9 }],
  meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
};

test('GLB asset checker reports triangle counts and accepts assets inside budget', () => {
  const report = inspectGlb(makeGlb(simpleDocument), 'desktop');
  assert.equal(report.triangles, 3);
  assert.equal(report.violations.length, 0);
});

test('GLB asset checker flags desktop and mobile file-size budget violations', () => {
  const oversized = makeGlb(simpleDocument, ASSET_BUDGETS.desktop.maxBytes);
  assert.match(inspectGlb(oversized, 'desktop').violations.join(' '), /File is/);
  assert.match(inspectGlb(oversized, 'mobile').violations.join(' '), /File is/);
});

test('GLB asset checker rejects malformed files and unknown tiers', () => {
  assert.throws(() => inspectGlb(Buffer.from('not glb'), 'desktop'), /valid binary glTF/);
  assert.throws(() => inspectGlb(makeGlb(simpleDocument), 'tablet'), /Unknown asset tier/);
});

test('mobile model triangle target is at most 40 percent of desktop', () => {
  assert.equal(validateMobileTriangleRatio(1000, 400), null);
  assert.match(validateMobileTriangleRatio(1000, 401), /40% of desktop/);
});
