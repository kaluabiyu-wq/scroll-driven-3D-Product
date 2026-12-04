import { useEffect, useState } from 'react';
import { useProduct } from '../core/preferences/ProductContext';

type XRNavigator = Navigator & { xr?: { isSessionSupported?: (mode: string) => Promise<boolean> } };
export default function ARButton() {
  const { product } = useProduct();
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    let active = true;
    const check = async () => {
      const ua = navigator.userAgent;
      const quickLook = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
      let webxr = false;
      try { webxr = !!(await (navigator as XRNavigator).xr?.isSessionSupported?.('immersive-ar')); } catch { webxr = false; }
      if (active) setSupported(Boolean(product.model && (webxr || quickLook)));
    };
    void check(); return () => { active = false; };
  }, [product.id, product.model]);
  useEffect(() => {
    if (!supported) return;
    if (document.querySelector('script[data-halo-model-viewer="true"]')) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
    script.dataset.haloModelViewer = 'true';
    document.head.appendChild(script);
  }, [supported]);
  if (!supported || !product.model) return null;
  return <model-viewer className="ar-viewer" src={product.model} ar ar-modes="webxr quick-look" camera-controls touch-action="pan-y" alt={`3D ${product.name} model`}><button slot="ar-button" className="ar-launch">View in AR</button></model-viewer>;
}
