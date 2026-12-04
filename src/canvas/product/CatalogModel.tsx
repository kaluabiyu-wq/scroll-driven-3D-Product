import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Color, type Group, type Mesh } from 'three';
import { KTX2Loader } from 'three-stdlib';
import gsap from 'gsap';
import { useProduct } from '../../core/preferences/ProductContext';
import { useProductVariant } from '../../core/preferences/VariantContext';
import { useQualitySettings } from '../../core/preferences/QualityContext';
import ProductHotspots from './ProductHotspots';
import ProceduralCatalogProduct from './ProceduralCatalogProduct';
import { useExplode } from './useExplode';
import { useProductMotion } from './useProductMotion';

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
        if ('color' in material && material.color instanceof Color) {
          gsap.to(material.color, { r: new Color(tint).r, g: new Color(tint).g, b: new Color(tint).b, duration: 0.55, ease: 'power2.inOut', overwrite: true });
        }
        if ('metalness' in material && typeof material.metalness === 'number' && variant.metalness !== undefined) material.metalness = variant.metalness;
        if ('roughness' in material && typeof material.roughness === 'number' && variant.roughness !== undefined) material.roughness = variant.roughness;
        if ('emissive' in material && material.emissive instanceof Color) {
          gsap.to(material.emissive, { r: hovered ? new Color(variant.accent).r : 0, g: hovered ? new Color(variant.accent).g : 0, b: hovered ? new Color(variant.accent).b : 0, duration: 0.3, overwrite: true });
          if ('emissiveIntensity' in material) material.emissiveIntensity = hovered ? 0.16 : 0;
        }
      });
    });
  }, [clone, variant, hovered]);
  useEffect(() => () => { clone.traverse((child) => { if ((child as Mesh).isMesh) { const mesh = child as Mesh; const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]; mats.forEach((material) => gsap.killTweensOf(material)); } }); }, [clone]);
  return <primitive object={clone} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} />;
}

export default function CatalogModel() {
  const root = useRef<Group>(null!);
  const { product } = useProduct();
  const { quality } = useQualitySettings();
  const modelUrl = quality.tier === 'low' && product.mobileModel ? product.mobileModel : product.model;

  useExplode(root, modelUrl, product.explodeParts ?? [], product.explodeTiming);
  useProductMotion(root, product.scale);

  return (
    <group ref={root}>
      {modelUrl ? <LoadedCatalogModel url={modelUrl} /> : <ProceduralCatalogProduct />}
      <ProductHotspots items={product.hotspots} />
    </group>
  );
}
