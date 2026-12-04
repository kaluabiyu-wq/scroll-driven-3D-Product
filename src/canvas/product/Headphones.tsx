import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MathUtils, type Group } from 'three';
import gsap from 'gsap';
import { GLB_MOBILE_URL, GLB_URL, USE_GLB } from '../../config/quality';
import { useQualitySettings } from '../../core/preferences/QualityContext';
import { clamp01, sampleKeys } from '../../animation/math';
import { scrollState } from '../../core/scroll/scrollState';
import ProceduralHeadphones from './ProceduralHeadphones';
import GlbHeadphones from './GlbHeadphones';
import ModelErrorBoundary from './ModelErrorBoundary';
import CalloutLayer from '../callouts/CalloutLayer';
import ProductHotspots from './ProductHotspots';

// Only the first product's GLB is eligible for preload; other catalogue models stay on demand.
if (USE_GLB) useGLTF.preload(GLB_URL);
import { useProduct } from '../../core/preferences/ProductContext';
import { useProductVariant } from '../../core/preferences/VariantContext';

/** Product reveal and restrained idle motion for the original Halo H1 model. */
export default function Headphones() {
  const group = useRef<Group>(null!);
  const { quality } = useQualitySettings();
  const { product, interactionEnabled } = useProduct();
  const { variant } = useProductVariant();
  const mobileModelAvailable = Boolean(GLB_MOBILE_URL);
  const selectedGlb = quality.tier === 'low' && mobileModelAvailable ? GLB_MOBILE_URL : GLB_URL;
  const shouldUseGlb = USE_GLB && (quality.tier !== 'low' || mobileModelAvailable);

  useEffect(() => {
    if (!group.current) return;
    const tl = gsap.timeline();
    group.current.scale.setScalar(0.64);
    group.current.position.y = -0.28;
    tl.to(group.current.scale, { x: 1, y: 1, z: 1, duration: 1.15, ease: 'expo.out' }, 0)
      .to(group.current.position, { y: 0, duration: 1.1, ease: 'power3.out' }, 0);
    return () => { tl.kill(); };
  }, [product.id]);

  const previousVariant = useRef(variant.id);
  useEffect(() => {
    if (previousVariant.current === variant.id) return;
    previousVariant.current = variant.id;
    if (!group.current) return;
    const tl = gsap.timeline();
    tl.to(group.current.scale, { x: 1.025, y: 1.025, z: 1.025, duration: 0.22, ease: 'power2.out' })
      .to(group.current.scale, { x: 1, y: 1, z: 1, duration: 0.48, ease: 'elastic.out(1, 0.55)' });
    return () => { tl.kill(); };
  }, [variant.id]);

  const idle = useRef(1);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const progress = clamp01((scrollState.current - product.scrollTiming.start) / (product.scrollTiming.end - product.scrollTiming.start));
    const targetRotation = sampleKeys(product.rotationKeys, progress);
    idle.current = MathUtils.damp(idle.current, interactionEnabled ? 0 : 1, 2.4, delta);
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, targetRotation + Math.sin(clock.elapsedTime * 0.16) * 0.055 * idle.current, 3.2, delta);
    const float = quality.tier === 'low' ? 0.012 : 0.026;
    group.current.position.y = MathUtils.damp(group.current.position.y, Math.sin(clock.elapsedTime * 0.52) * float, 2.4, delta);
  });

  return (
    <group ref={group} scale={0.88}>
      {shouldUseGlb ? <ModelErrorBoundary fallback={<ProceduralHeadphones />}><GlbHeadphones url={selectedGlb} /></ModelErrorBoundary> : <ProceduralHeadphones />}
      <CalloutLayer />
      <ProductHotspots items={product.hotspots} />
    </group>
  );
}
