import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { Color } from 'three';
import gsap from 'gsap';
import type { Group, Mesh } from 'three';

import { useProductVariant } from '../../core/preferences/VariantContext';
import { useProduct } from '../../core/preferences/ProductContext';
import { useExplode } from './useExplode';

/** Loads a Blender export, clones its materials and applies the selected finish. */
export default function GlbHeadphones({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const { variant } = useProductVariant();
  const { product } = useProduct();
  const productScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!('isMesh' in object) || !object.isMesh) return;
      const mesh = object as Mesh;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((material) => material.clone())
        : mesh.material.clone();
    });
    return clone;
  }, [scene]);
  const root = useRef<Group>(null!);
  useExplode(root, productScene, product.explodeParts ?? [], product.explodeTiming);

  useEffect(() => {
    productScene.traverse((object) => {
      if (!('isMesh' in object) || !object.isMesh) return;
      const mesh = object as Mesh;
      const name = mesh.name.toLowerCase();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const color = name.includes('cushion') ? variant.foam
        : name.includes('logo') ? variant.accent
        : name.includes('cup') ? variant.shell : null;
      if (!color) return;
      materials.forEach((material) => {
        const target = new Color(color);
        if ('color' in material && material.color instanceof Color) gsap.to(material.color, { r: target.r, g: target.g, b: target.b, duration: 0.58, ease: 'power2.inOut', overwrite: true });
        if (name.includes('logo') && 'emissive' in material && material.emissive instanceof Color) gsap.to(material.emissive, { r: target.r, g: target.g, b: target.b, duration: 0.58, ease: 'power2.inOut', overwrite: true });
      });
    });
  }, [productScene, variant]);

  useEffect(() => () => {
    productScene.traverse((object) => {
      if (!('isMesh' in object) || !object.isMesh) return;
      const mesh = object as import('three').Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => { gsap.killTweensOf(material); if ('color' in material) gsap.killTweensOf(material.color); if ('emissive' in material) gsap.killTweensOf(material.emissive); });
    });
  }, [productScene]);

  return (
    <group ref={root}>
      <primitive object={productScene} />
    </group>
  );
}
