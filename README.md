# Halo Story

A React 19 + React Three Fiber product-story experience built with drei, GSAP, Lenis, Vite and TypeScript.

## Quick start

Use Node.js 22.6 or newer (the test and part-check scripts use Node's built-in TypeScript type stripping).

```bash
npm ci
npm run dev
```

## Quality checks

```bash
npm run check
```

`npm run check` runs the unit suite, validates GLB asset budgets and performs the TypeScript/Vite production build. Run `npm run check:parts` when validating exported model mesh names.

Optional browser tests require Playwright and Chromium:

```bash
npm install -D @playwright/test
npx playwright install chromium
npm run test:e2e
```

## Environment

Set `VITE_SITE_URL` to the production HTTPS origin before building so canonical URLs, sitemap and product landing pages use the deployed domain. `CHECKOUT_URL` is an optional public hosted-checkout redirect destination; it is not a payment backend or secret.

## Project guides

- [Architecture](docs/architecture.md)
- [Assets and model pipeline](docs/assets.md)
- [Release checklist](docs/release-checklist.md)
- [Current status and validation caveats](docs/status.md)

The catalogue prices and several product-content fields are placeholders. Lighthouse, physical-device performance, Playwright browser execution, AR compatibility and full accessibility audits remain unverified until tested in the target deployment environment.
