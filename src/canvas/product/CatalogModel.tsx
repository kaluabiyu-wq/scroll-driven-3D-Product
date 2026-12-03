import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Color, MathUtils, type Group, type Mesh } from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { useThree } from '@react-three/fiber';
import { useProduct } from '../../core/preferences/ProductContext';
import { useProductVariant } from '../../core/preferences/VariantContext';
import { useQualitySettings } from '../../core/preferences/QualityContext';
import { scrollState } from '../../core/scroll/scrollState';
import { clamp01, sampleKeys } from '../../animation/math';
import ProductHotspots from './ProductHotspots';
import ProceduralCatalogProduct from './ProceduralCatalogProduct';
import { useExplode } from './useExplode';

function LoadedCatalogModel({ url }: { url: string }) {
  const gl = useThree((state) => state.gl);
  const ktx2 = useMemo(() => new KTX2Loader().setTranscoderPath('/basis/').detectSupport(gl), [gl]);
  const { scene } = useGLTF(url, true, true, (loader) => loader.setKTX2Loader(ktx2));
  const { variant } = useProductVariant();
  const [hovered, setHovered] = useState(false);
  const clone = useMemo(() => {
    const object = scene.clone(true);
    object.traverse((child) => {
      if ((child as Mesh).isMesh) {
        const mesh = child as Mesh;
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone();
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return object;
  }, [scene]);
  useEffect(() => {
    clone.traverse((child) => {
      if (!(child as Mesh).isMesh) return;
      const mesh = child as Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const n = mesh.name.toLowerCase();
      const tint = n.includes('screen') || n.includes('display') ? '#182538'
        : n.includes('accent') || n.includes('control') || n.includes('tip') || n.includes('crown') || n.includes('pin') || n.includes('connector') || n.includes('bezel') || n.includes('button') || n.includes('grille') || n.includes('loop') || n.includes('trim') || n.includes('stem') ? variant.accent
        : n.includes('strap') || n.includes('foam') ? variant.foam : variant.shell;
      mats.forEach((material) => {
        if ('color' in material && material.color instanceof Color) material.color.set(tint);
        if ('metalness' in material && typeof material.metalness === 'number' && variant.metalness !== undefined) material.metalness = variant.metalness;
        if ('roughness' in material && typeof material.roughness === 'number' && variant.roughness !== undefined) material.roughness = variant.roughness;
        if ('emissive' in material && material.emissive instanceof Color) {
          material.emissive.set(hovered ? variant.accent : '#000000');
          if ('emissiveIntensity' in material) material.emissiveIntensity = hovered ? 0.22 : 0;
        }
      });
    });
  }, [clone, variant, hovered]);
  return <primitive object={clone} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} />;
}

export default function CatalogModel() {
  const root = useRef<Group>(null!);
  const { product } = useProduct();
  const { quality } = useQualitySettings();
  const modelUrl = quality.tier === 'low' && product.mobileModel ? product.mobileModel : product.model;
  useExplode(root, modelUrl, product.explodeParts ?? [], product.explodeTiming);
  useEffect(() => { if (root.current) root.current.scale.setScalar(product.scale * 0.88); }, [product.id, product.scale]);
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const p = clamp01((scrollState.current - product.scrollTiming.start) / (product.scrollTiming.end - product.scrollTiming.start));
    root.current.rotation.y = sampleKeys(product.rotationKeys, p);
    const nextScale = MathUtils.damp(root.current.scale.x, product.scale, 7, delta);
    root.current.scale.setScalar(nextScale);
    root.current.position.y = Math.sin(clock.elapsedTime * 0.75) * 0.035;
  });
  return (
    <group ref={root}>
      {modelUrl ? (
        <LoadedCatalogModel url={modelUrl} />
      ) : (
        <ProceduralCatalogProduct />
      )}
      <ProductHotspots items={product.hotspots} />
    </group>
  );
}
