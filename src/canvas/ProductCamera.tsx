import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CatmullRomCurve3, Vector3, type PerspectiveCamera } from 'three';
import { useProduct } from '../core/preferences/ProductContext';
import { scrollState } from '../core/scroll/scrollState';
import { clamp01, sampleKeys } from '../animation/math';

/** Product-specific Catmull-Rom camera path, sampled over that product's scroll window. */
export default function ProductCamera() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const aspect = useThree((state) => state.size.width / state.size.height);
  const { product, interactionEnabled } = useProduct();
  const fallbackPath = [{ position: product.camera, lookAt: [0, 0, 0] as [number, number, number] }];
  const path = product.cameraPath ?? fallbackPath;
  const positionCurve = useMemo(() => new CatmullRomCurve3(
    path.map((key) => new Vector3(...key.position)), false, 'catmullrom', 0.5,
  ), [path]);
  const lookCurve = useMemo(() => new CatmullRomCurve3(
    path.map((key) => new Vector3(...key.lookAt)), false, 'catmullrom', 0.5,
  ), [path]);
  const position = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);

  useFrame(() => {
    if (interactionEnabled) return;
    const { start, end } = product.scrollTiming;
    const progress = clamp01((scrollState.current - start) / Math.max(0.001, end - start));
    position.copy(positionCurve.getPoint(progress));
    target.copy(lookCurve.getPoint(progress));
    if (aspect < 1) {
      const pullback = Math.min(2, 1 / Math.pow(aspect, 0.6));
      position.sub(target).multiplyScalar(pullback).add(target);
    }
    camera.position.copy(position);
    camera.lookAt(target);
    if (product.cameraFovKeys?.length) {
      const fov = sampleKeys(product.cameraFovKeys, progress);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
  });
  return null;
}
