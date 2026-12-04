# Product Studio: scroll-driven multi-product catalogue

React + Vite + TypeScript + three + @react-three/fiber + drei + GSAP ScrollTrigger + Lenis.

A collection of eight product references supplied as photographs: headphones, earbuds, speaker, power bank, USB charger, smartwatch, USB drive and USB cables. The existing scroll-driven Three.js/R3F experience, product navigation, loading flow, responsive quality controls and accessibility fallbacks are retained.

The supplied ZIP contains JPG photographs, not 3D model files. The existing GLBs remain lightweight category concept models for earbuds, speaker and smartwatch; they are not scans of the pictured products. Products without matching models use an explicit photo-preview stage. Displayed prices are illustrative placeholders; verified technical specifications must be supplied by the owner before launch.

## Product catalogue assets

- Product metadata and story copy: `src/config/products.ts`
- Supplied product photographs: `public/products/`
- Existing optional concept GLBs: `public/models/`
- Catalogue navigation and product information: `src/ui/ProductDock.tsx`
- 3D/photo preview selection: `src/canvas/product/CatalogModel.tsx`

Add exact product GLBs only when you have the corresponding model files and permission to use them. A single photograph is not sufficient to reconstruct an accurate production-ready 3D model.


## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run check:assets # validate custom GLB file/texture/triangle budgets
npm run preview    # serve the production build
npm run test:e2e   # optional browser tests (see below)
```

No model file is needed: the app draws a built-in procedural headphones model that uses the
same part names as the Blender export, so the exploded view works straight away.

## Use your own Blender model

1. Export a GLB from Blender (see `docs/blender-guide.md`) to `public/models/product.glb`.
2. Copy `.env.example` to `.env` and set `VITE_USE_GLB=true`.
3. Restart `npm run dev`. The console warns about any part name from `src/config/parts.ts`
   that the model does not contain.

## Where to change things

| I want to change...                      | Edit                              |
|------------------------------------------|-----------------------------------|
| Text, number of chapters, left/right     | `src/config/chapters.ts`          |
| Camera path (position and look-at)       | `src/config/camera-path.ts`       |
| Model turn, field of view, explode timing| `src/config/timeline.ts`          |
| Which parts explode, how far, how late   | `src/config/parts.ts`             |
| Mobile quality, GLB switch               | `src/config/quality.ts`           |
| Colours and type                         | `src/index.css` (`:root` tokens)
| Product finishes                        | `src/config/variants.ts` and `src/canvas/product/ProceduralHeadphones.tsx`  |

Each chapter declares its exact `start` and `end` progress values in `src/config/chapters.ts`.
The page allocates 700 viewport-heights to the scrollable story. The final chapter fills
the remaining viewport at the end, so all seven ranges match the roadmap's 0.00–1.00 timeline.

## How scroll drives the scene

```
Lenis smooth scroll -> ScrollTrigger (#story, progress 0..1)
   -> scrollState.target            (src/core/scroll)
   -> ScrollSync eases -> scrollState.current   (every frame, before other frame hooks)
   -> CameraRig, Headphones rotation, useExplode all read scrollState.current
```

`scrollState` is a plain object, not React state, so nothing re-renders at 60 fps.
GSAP animates only the text; `useFrame` animates only the 3D scene.

## Fallbacks

- No WebGL, or `prefers-reduced-motion: reduce`: a static page with the same copy (`src/fallback`).
- Touch or narrow screens: lower pixel ratio, no contact shadow, camera pulls back in portrait.

## Project structure

```
src/
  config/       chapters, camera-path, timeline, parts, quality
  core/         scroll (state, Lenis + ScrollTrigger, active chapter), device detection
  animation/    pure maths: remap, easing, keyframe sampling, explode amounts
  canvas/       SceneCanvas, CameraRig, ScrollSync, product/ (model, explode hook)
  ui/           Story, Header, Loader, ProgressRail, ScrollHint
  fallback/     StaticStory
docs/           Blender guide
source/         keep your .blend file here (not served)
```

## Offline and installable experience

The production build registers a small service worker and web app manifest. It caches the app shell and same-origin built assets as they are used, so a previously visited story can reopen offline. A small status notice announces when the browser loses its connection. Bump the cache version in `public/sw.js` when changing the offline shell.

The 3D render loop pauses while the browser tab is hidden or the story section is outside the viewport. ScrollTrigger refreshes after viewport and orientation changes, without doing layout work in the animation frame loop. Device tiers still cap pixel ratio and disable contact shadows on low-tier devices.

## Model asset pipeline

- Keep the editable `.blend` source outside `public/` (for example in `source/`).
- Export a desktop GLB to `public/models/product.glb` and a separate reduced-triangle mobile GLB when available.
- Validate required node names with `npm run check:parts -- public/models/product.glb`.
- Validate desktop/mobile file size, embedded texture dimensions and the mobile <=40% triangle target with `npm run check:assets -- public/models/product.glb public/models/product-mobile.glb`. Missing custom assets are skipped while the procedural demo is active.
- Install the optional optimizer once with `npm i -D @gltf-transform/cli`, then run `node scripts/optimize-model.mjs input.glb output.glb`.
- Keep model files under the budgets in `docs/performance-budget.md`; do not commit assets without a clear licence.

## Browser tests

Install the optional Playwright runner and Chromium with `npm i -D @playwright/test` and `npx playwright install chromium`, then run `npm run test:e2e`. The suite covers story navigation, the skip link, reduced motion, no-WebGL fallback and a mobile viewport.

## Notes

- Fonts load from Google Fonts with a system fallback; the story remains readable if the font request is unavailable.
- The 3D scene uses the bundled local studio environment map at `public/studio.hdr`.
- A real desktop GLB, separately authored mobile GLB, physical-device profiling, Lighthouse scores and cross-browser QA are still release tasks. The built-in procedural model is used by default.
- The current catalogue is based on eight owner-supplied product photographs. Price and technical specifications are not inferred from images; no payment, waitlist or analytics backend is connected.

## Product experience additions

The experience retains the native share/copy-link control, contextual Back to top action, exploded-view labels, connector lines and accessible loading progress. The eight supplied product photos appear in the catalogue and product details. Unverified technical claims are not presented as facts; launch specification fields are explicit placeholders in src/config/content.ts.

## Continuous integration and release QA

GitHub Actions runs `npm ci`, the unit suite, optional GLB budget checks and the production build for pushes and pull requests. Use `docs/qa-release-checklist.md` for the additional real-browser, accessibility, device-performance and deployment checks that cannot be proven by unit tests alone.

## Graphics quality control

Use the on-screen **3D quality** selector to choose Auto, Low, Medium or High. Auto selects a conservative tier from available device hints; manual choices override the automatic tier. The selection is saved locally. Low reduces pixel ratio and geometry detail and disables shadows/antialiasing; High enables the full desktop quality budget. Changing tiers rebuilds the WebGL renderer so the selected settings take effect consistently.

## Product finishes

Only the supplied pictured finish is shown. Add finish selectors after verified alternate product photographs or approved model materials are provided.

## Model failure recovery

When `VITE_USE_GLB=true`, a missing, corrupt or incompatible GLB falls back to the built-in procedural headphones. This is intentionally isolated from the page-level error boundary so a model asset problem does not disable the rest of the interactive story. Development mode logs the underlying loader error to the console.

Automatic quality also considers browser Data Saver and slow-2G/2G network hints, preferring the Low tier on constrained connections. Visitors can still override Auto with an explicit quality selection.


## Real product catalogue

The catalogue contains the eight products supplied in `3d products.zip`: headphones, earbuds, speaker, power bank, USB charger, smartwatch, USB drive and USB cables. Original JPEGs are stored in `public/products/`; product names, descriptions, photo paths, camera settings, scroll timing and hotspots are configured in `src/config/products.ts`.

The supplied archive contains photographs only, not matching 3D models. The existing headphone procedural geometry and three compact category GLBs (earbuds, speaker and smartwatch) remain illustrative concept previews, not exact scans of the photographed products. The other products use a labelled photo-preview stage until matching GLBs are supplied. Prices are displayed as “Price not provided” because the archive contains no pricing information.

The local demo-bag counter is not connected to a real cart, checkout or payment provider. No new dependencies are required. The service worker cache was versioned and now caches `/products/` images after they are requested.


## Variants, cart and AR preview

Each catalogue entry currently exposes three configurable finish presets (`As pictured`, `Sand`, `Ice`) from `src/config/products.ts`. These are illustrative material presets applied to the loaded model; they are not verified manufacturer colourways or a guarantee that every third-party GLB uses the expected material slots. Variant preference is stored per product in local storage.

The client-side cart supports product/finish line items, quantity changes, removal and subtotal calculation. Displayed prices are explicitly marked as placeholders. The cart Buy action can redirect to a public hosted checkout destination configured through CHECKOUT_URL; no order API, inventory validation or payment backend is included.

The AR control is capability-gated and uses the browser's model-viewer integrations where supported (WebXR / Android Scene Viewer and Apple Quick Look). Availability depends on browser, device and model support; it is not guaranteed on desktop browsers.

Run quality checks:

```bash
npm test
npm run check:assets
npm run build
npm run test:e2e
```

Playwright is an optional development dependency in this archive. Install `@playwright/test` and Chromium before running the E2E suite. Lighthouse and physical-device performance must be measured on the target deployment; this repository does not claim measured scores.

## Motion and 3D quality tiers

The product presentation uses GSAP-timed model assembly and finish transitions, eased product-camera settling, restrained idle float/rotation, scroll-linked chapter parallax and desktop-only magnetic CTA feedback. Orbit mode exposes a drag/zoom hint. The studio lighting rig is shared across products; contact shadows follow the selected quality tier, while bloom, depth of field and vignette are enabled only on High. Low and Medium avoid the post-processing composer, and the existing reduced-motion preference selects the static story instead of mounting the animated WebGL experience.

After installing dependencies, validate the motion update with:

```bash
npm test
npm run check:assets
npm run build
npm run test:e2e
```

Review animation pacing, orbit guidance, high-tier post-processing and reduced-motion behavior in real browsers and on physical mobile devices before release. Automated source tests do not replace visual or GPU performance validation.


## Launch content and checkout (Phase 3)

All owner-editable launch copy is centralized in `src/config/content.ts`, keyed by product ID. Update the specification values, feature descriptions, in-the-box list, FAQ answers and testimonial placeholders there. The current entries are deliberately placeholders; customer quotes are visibly labelled as placeholders and must be replaced with approved reviews or removed before launch. Product images alone do not establish technical specifications, package contents, compatibility, performance, warranty or customer sentiment.

The product detail experience includes:
- Specification cards and a feature grid.
- An in-the-box list.
- FAQ accordions and clearly marked testimonial placeholders.
- The existing finish comparison and a site footer.
- A sticky buy bar showing the selected product, finish and current price label; its Add to cart action adds the active finish to the existing cart.

### Hosted checkout hook

Set the public `CHECKOUT_URL` environment variable to your hosted checkout destination before building:

```dotenv
CHECKOUT_URL=https://your-hosted-checkout.example
```

Vite is configured to expose `CHECKOUT_URL` to client code. This is appropriate only for a public destination URL; never put API keys, payment secrets or private credentials in it. The cart Buy button redirects to that URL when configured. If it is unset, the cart displays a setup notice instead. This hook does not create a checkout session or pass cart line items to a provider; implement that through a trusted server/backend or provider integration before taking payments.

Run `npm test`, `npm run check:assets`, `npm run build` and `npm run test:e2e` after installing dependencies. Replace all content placeholders and validate the hosted checkout flow before launch.

## Phase 4: performance, accessibility and SEO

- The WebGL scene and long-form product details are separate lazy-loaded chunks; the product details mount shortly before scrolling into view. The AR `model-viewer` library is requested only after the browser/device capability check succeeds.
- Only the optional hero headphones GLB is eligible for preload, and only when `VITE_USE_GLB=true`. Other catalogue GLBs remain on-demand. The default procedural hero does not download an unused GLB.
- Product photos have responsive AVIF and WebP derivatives with source-width-accurate `srcset` descriptors and the original JPG as a fallback. Regenerate them with `npm run images:generate` (requires Pillow with WebP and AVIF support).
- Product-specific metadata and JSON-LD are updated when the selected product changes. Production builds also generate crawlable static landing documents at `/products/<product-id>/`, plus `public/sitemap.xml` and `public/robots.txt`.
- Set `VITE_SITE_URL` to the real HTTPS origin before building/deploying. The default `https://example.com` value is a placeholder and must not be shipped unchanged.
- `npm run build` generates the sitemap, type-checks, builds the app, then generates the eight static product SEO pages. The service-worker cache namespace is bumped when the app shell changes.
- Visible focus indicators, semantic metadata, descriptive product-image alt text, and reduced-motion CSS safeguards are included. These are implementation improvements, not a substitute for a full WCAG audit.

### Phase 4 release validation

Run `npm ci`, `npm test`, `npm run check:assets`, `npm run check:parts` and `npm run build`. Then run Lighthouse against the deployed production build on a representative mobile profile. Targets are Performance >= 90, Accessibility 100 and Best Practices 100; no score is claimed until Lighthouse has actually been run. Also test keyboard/screen-reader flows, 360px and ultrawide layouts, product deep links, WebP/AVIF fallback, reduced motion, no-WebGL and the AR capability gates.
