import { lazy, Suspense, useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { hasWebGL } from './core/device/detect';
import { useSmoothScroll } from './core/scroll/useSmoothScroll';
const SceneCanvas = lazy(() => import('./canvas/SceneCanvas'));
import Story from './ui/Story';
import Header from './ui/Header';
import Loader from './ui/Loader';
import ProgressRail from './ui/ProgressRail';
import ScrollHint from './ui/ScrollHint';
import StaticStory from './fallback/StaticStory';
import { VariantProvider } from './core/preferences/VariantContext';
import { ProductProvider } from './core/preferences/ProductContext';
import ProductDock from './ui/ProductDock';
import ColorSwitcher from './ui/ColorSwitcher/ColorSwitcher';
const ProductDetails = lazy(() => import('./ui/Details/ProductDetails'));
import DeferredMount from './ui/DeferredMount';
import ProductSEO from './ui/ProductSEO';
import ShareControls from './ui/ShareControls';
import BackToTop from './ui/BackToTop';
import NetworkStatus from './ui/NetworkStatus';
import KeyboardNavigation from './ui/KeyboardNavigation/KeyboardNavigation';
import QualitySettings from './ui/QualitySettings/QualitySettings';
import { QualityProvider } from './core/preferences/QualityContext';
import ExperienceErrorBoundary from './ui/ExperienceErrorBoundary';
import PWAInstallPrompt from './ui/PWAInstallPrompt';
import { CartProvider } from './core/preferences/CartContext';
import { useProduct } from './core/preferences/ProductContext';
import { useProductVariant } from './core/preferences/VariantContext';
import CartDrawer from './ui/CartDrawer';
import MagneticButtons from './ui/MagneticButtons';
import StickyBuyBar from './ui/StickyBuyBar';


function ThemeFrame({ children }: { children: ReactNode }) {
  const { product } = useProduct();
  const { variant } = useProductVariant();
  const themeStyle = {
    '--product-accent': variant.accent,
    '--product-accent-soft': `${variant.accent}26`,
    '--product-shell': variant.shell,
    '--product-foam': variant.foam,
  } as CSSProperties;
  return <div className="app-theme" data-product={product.id} data-finish={variant.id} style={themeStyle}>{children}</div>;
}

function FullExperience() {
  useSmoothScroll();

  return (
    <>
      <main id="main-content">
        <Suspense fallback={<div className="canvas-loading" aria-hidden="true" />}><SceneCanvas /></Suspense>
        <Header />
        <ProductDock />
        <ShareControls />
        <Story />
        <DeferredMount minHeight="64rem"><ProductDetails /></DeferredMount>
        <StickyBuyBar />
        <CartDrawer />
        <ProgressRail />
        <ScrollHint />
        <ColorSwitcher />
        <BackToTop />
        <NetworkStatus />
        <KeyboardNavigation />
        <QualitySettings />
        <Loader />
        <MagneticButtons />
      </main>
    </>
  );
}

export default function App() {
  const [webglUnavailable, setWebglUnavailable] = useState(() => !hasWebGL());
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(motion.matches);
    const onWebglLost = () => setWebglUnavailable(true);
    window.addEventListener('halo:webgl-lost', onWebglLost);
    motion.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('halo:webgl-lost', onWebglLost);
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  const mode = webglUnavailable || reducedMotion ? 'static' : 'full';
  return (
    <QualityProvider>
    <ProductProvider>
    <CartProvider>
    <VariantProvider>
      <ThemeFrame>
      <ProductSEO />
      <PWAInstallPrompt />
      {mode === 'full' ? (
        <ExperienceErrorBoundary><FullExperience /></ExperienceErrorBoundary>
      ) : <div id="main-content"><StaticStory /><ProductDock interactive={false} /><DeferredMount minHeight="64rem"><ProductDetails /></DeferredMount><StickyBuyBar /><CartDrawer /></div>}
      </ThemeFrame>
    </VariantProvider>
    </CartProvider>
    </ProductProvider>
    </QualityProvider>
  );
}

