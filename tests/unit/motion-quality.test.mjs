import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('cinematic post-processing is gated to the high quality tier', () => {
  const scene = read('src/canvas/SceneCanvas.tsx');
  assert.match(scene, /quality\.tier === 'high'\s*&&\s*<HighQualityPost\s*\/>/);
  assert.match(scene, /quality\.shadows\s*&&\s*<ContactShadows/);
});

test('high-quality post stack includes bloom, depth of field and vignette', () => {
  const post = read('src/canvas/HighQualityPost.tsx');
  assert.match(post, /UnrealBloomPass/);
  assert.match(post, /BokehPass/);
  assert.match(post, /VignetteShader/);
});

test('catalogue models include staged GSAP assembly and interaction-damped idle motion', () => {
  const motion = read('src/canvas/product/useProductMotion.ts');
  assert.match(motion, /expo\.out/);
  assert.match(motion, /interactionEnabled \? 0 : 1/);
  assert.match(motion, /Math\.sin\(clock\.elapsedTime \* 0\.16\)/);
  for (const renderer of ['Headphones.tsx', 'CatalogModel.tsx']) {
    assert.match(read(`src/canvas/product/${renderer}`), /useProductMotion/);
  }
});

test('desktop magnetic interactions opt out for reduced motion and coarse pointers', () => {
  const magnetic = read('src/ui/MagneticButtons.tsx');
  assert.match(magnetic, /prefers-reduced-motion: reduce/);
  assert.match(magnetic, /pointer: coarse/);
});

test('orbit mode provides an accessible drag and zoom hint', () => {
  const scene = read('src/canvas/SceneCanvas.tsx');
  assert.match(scene, /role="status"/);
  assert.match(scene, /Drag to rotate · Scroll to zoom/);
});
