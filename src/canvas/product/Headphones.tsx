import { useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import type { Group } from 'three';
import { GLB_MOBILE_URL, GLB_URL, USE_GLB } from '../../config/quality';
import { useQualitySettings } from '../../core/preferences/QualityContext';
import ProceduralHeadphones from './ProceduralHeadphones';
import GlbHeadphones from './GlbHeadphones';
import ModelErrorBoundary from './ModelErrorBoundary';
import CalloutLayer from '../callouts/CalloutLayer';
import ProductHotspots from './ProductHotspots';
import { useProduct } from '../../core/preferences/ProductContext';
import { useProductMotion } from './useProductMotion';

// Only the first product's GLB is eligible for preload; other catalogue models stay on demand.
if (USE_GLB) useGLTF.preload(GLB_URL);

/** Halo H1 renderer: shared presentation motion with GLB and procedural fallbacks. */
export default function Headphones() {
  const group = useRef<Group>(null!);
  const { quality } = useQualitySettings();
  const { product } = useProduct();
  const mobileModelAvailable = Boolean(GLB_MOBILE_URL);
  const selectedGlb = quality.tier === 'low' && mobileModelAvailable ? GLB_MOBILE_URL : GLB_URL;
  const shouldUseGlb = USE_GLB && (quality.tier !== 'low' || mobileModelAvailable);

  useProductMotion(group, 1, 0.64, -0.28, false);

  return (
    <group ref={group}>
      {shouldUseGlb
        ? <ModelErrorBoundary fallback={<ProceduralHeadphones />}><GlbHeadphones url={selectedGlb} /></ModelErrorBoundary>
        : <ProceduralHeadphones />}
      <CalloutLayer />
      <ProductHotspots items={product.hotspots} />
    </group>
  );
}
