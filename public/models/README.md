# Product models

The catalogue includes three lightweight concept GLBs: `aero-earbuds.glb`, `sonora-speaker.glb`, and `pulse-watch.glb`. They are generated demo assets. Replace them with licensed production models when available and update `src/config/products.ts` if paths change.

The original Halo H1 headphone story continues to use its procedural fallback. To use a custom headphone model, add `product.glb`, set `VITE_USE_GLB=true`, and use the mesh names documented in `src/config/parts.ts`.

The product viewer uses Drei `useGLTF`, which supports Draco decoding. Keep GLB files within the configured 3 MiB desktop asset budget; use a separately optimized mobile model when production geometry is heavier. Run `npm run check:assets` to validate every catalogue GLB.
