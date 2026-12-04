import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import type { Group } from 'three';
import gsap from 'gsap';
import { useProduct } from '../../core/preferences/ProductContext';
import { useProductVariant } from '../../core/preferences/VariantContext';
import { useQualitySettings } from '../../core/preferences/QualityContext';
import { scrollState } from '../../core/scroll/scrollState';
import { clamp01, sampleKeys } from '../../animation/math';

/** Shared GSAP entrance/finish pulse and low-amplitude scroll-synchronised idle motion. */
export function useProductMotion(
  root: { current: Group | null },
  targetScale: number,
  initialScale = 0.72,
  initialY = -0.22,
  animateTilt = true,
) {
  const { product, interactionEnabled } = useProduct();
  const { variant } = useProductVariant();
  const { quality } = useQualitySettings();
  const previousVariant = useRef(variant.id);

  useEffect(() => {
    if (!root.current) return;
    const timeline = gsap.timeline();
    root.current.scale.setScalar(targetScale * initialScale);
    root.current.position.y = initialY;
    timeline.to(root.current.scale, {
      x: targetScale, y: targetScale, z: targetScale,
      duration: 1.05, ease: 'expo.out',
    }, 0);
    timeline.to(root.current.position, { y: 0, duration: 1.05, ease: 'power3.out' }, 0);
    if (animateTilt) timeline.fromTo(root.current.rotation, { x: -0.16 }, { x: 0, duration: 1.1, ease: 'power2.out' }, 0);
    return () => { timeline.kill(); };
  }, [product.id, targetScale, initialScale, initialY, animateTilt, root]);

  useEffect(() => {
    if (previousVariant.current === variant.id) return;
    previousVariant.current = variant.id;
    if (!root.current) return;
    const pulse = gsap.timeline();
    pulse.to(root.current.scale, {
      x: targetScale * 1.025, y: targetScale * 1.025, z: targetScale * 1.025,
      duration: 0.22, ease: 'power2.out',
    }).to(root.current.scale, {
      x: targetScale, y: targetScale, z: targetScale,
      duration: 0.48, ease: 'elastic.out(1, 0.55)',
    });
    return () => { pulse.kill(); };
  }, [variant.id, targetScale, root]);

  const idle = useRef(0);
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const range = product.scrollTiming.end - product.scrollTiming.start;
    const progress = clamp01((scrollState.current - product.scrollTiming.start) / (range || 1));
    const baseRotation = sampleKeys(product.rotationKeys, progress);
    idle.current = MathUtils.damp(idle.current, interactionEnabled ? 0 : 1, 2.4, delta);
    root.current.rotation.y = MathUtils.damp(
      root.current.rotation.y,
      baseRotation + Math.sin(clock.elapsedTime * 0.16) * 0.055 * idle.current,
      3.2, delta,
    );
    const amplitude = quality.tier === 'low' ? 0.012 : 0.026;
    root.current.position.y = MathUtils.damp(
      root.current.position.y,
      Math.sin(clock.elapsedTime * 0.52) * amplitude,
      2.4, delta,
    );
  });
}
