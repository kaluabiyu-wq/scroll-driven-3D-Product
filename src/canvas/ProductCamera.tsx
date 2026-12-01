import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { useProduct } from '../core/preferences/ProductContext';

/** Applies the selected catalogue product's camera framing when it becomes active. */
export default function ProductCamera() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { product } = useProduct();
  useEffect(() => {
    camera.position.set(...product.camera);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, product]);
  return null;
}
