import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Color, MathUtils, type Group, type Mesh } from 'three';
import { KTX2Loader } from 'three-stdlib';
import gsap from 'gsap';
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
  const { product, interactionEnabled } = useProduct();
  const { variant } = useProductVariant();
  const { quality } = useQualitySettings();
  const modelUrl = quality.tier === 'low' && product.mobileModel ? product.mobileModel : product.model;
  useExplode(root, modelUrl, product.explodeParts ?? [], product.explodeTiming);

  // Assemble the object into place on mount/product change; finish changes get a restrained scale pulse.
  useEffect(() => {
    if (!root.current) return;
    const targetScale = product.scale;
    const timeline = gsap.timeline();
    root.current.scale.setScalar(targetScale * 0.72);
    root.current.position.y = -0.22;
    timeline.to(root.current.scale, { x: targetScale, y: targetScale, z: targetScale, duration: 1.05, ease: 'expo.out' }, 0);
    timeline.to(root.current.position, { y: 0, duration: 1.05, ease: 'power3.out' }, 0);
    timeline.fromTo(root.current.rotation, { x: -0.16 }, { x: 0, duration: 1.1, ease: 'power2.out' }, 0);
    return () => { timeline.kill(); };
  }, [product.id, product.scale]);

  const previousVariant = useRef(variant.id);
  useEffect(() => {
    if (previousVariant.current === variant.id) return;
    previousVariant.current = variant.id;
    if (!root.current) return;
    const pulse = gsap.timeline();
    pulse.to(root.current.scale, { x: product.scale * 1.025, y: product.scale * 1.025, z: product.scale * 1.025, duration: 0.22, ease: 'power2.out' })
      .to(root.current.scale, { x: product.scale, y: product.scale, z: product.scale, duration: 0.48, ease: 'elastic.out(1, 0.55)' });
    return () => { pulse.kill(); };
  }, [variant.id]);

  const interactionDamp = useRef(0);
  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const p = clamp01((scrollState.current - product.scrollTiming.start) / (product.scrollTiming.end - product.scrollTiming.start));
    const baseRotation = sampleKeys(product.rotationKeys, p);
    interactionDamp.current = MathUtils.damp(interactionDamp.current, interactionEnabled ? 0 : 1, 2.4, delta);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, baseRotation + Math.sin(clock.elapsedTime * 0.16) * 0.055 * interactionDamp.current, 3.2, delta);
    const float = quality.tier === 'low' ? 0.012 : 0.026;
    root.current.position.y = MathUtils.damp(root.current.position.y, Math.sin(clock.elapsedTime * 0.52) * float, 2.4, delta);
  });
  return (
    <group ref={root}>
      {modelUrl ? <LoadedCatalogModel url={modelUrl} /> : <ProceduralCatalogProduct />}
      <ProductHotspots items={product.hotspots} />
    </group>
  );
}
