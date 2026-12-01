import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { useQualitySettings } from '../core/preferences/QualityContext';
import { useProduct } from '../core/preferences/ProductContext';
import CameraRig from './CameraRig';
import ProductCamera from './ProductCamera';
import ScrollSync from './ScrollSync';
import Headphones from './product/Headphones';
import CatalogModel from './product/CatalogModel';
import ModelErrorBoundary from './product/ModelErrorBoundary';

/** Fixed full-screen product canvas; pointer input is enabled only in explore mode. */
export default function SceneCanvas() {
  const { quality } = useQualitySettings();
  const { product, interactionEnabled } = useProduct();
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible');
  const [inViewport, setInViewport] = useState(true);

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', update);
    const observer = new IntersectionObserver(([entry]) => setInViewport(entry.isIntersecting), { threshold: 0 });
    const layer = document.querySelector('#story');
    if (layer) observer.observe(layer);
    return () => { document.removeEventListener('visibilitychange', update); observer.disconnect(); };
  }, []);

  return (
    <div className={`canvas-layer${interactionEnabled ? ' canvas-layer--interactive' : ''}`}>
      <Canvas
        key={quality.tier}
        dpr={quality.dpr}
        camera={{ fov: 38, position: product.camera, near: 0.1, far: 60 }}
        gl={{ antialias: quality.antialias, powerPreference: 'high-performance' }}
        frameloop={visible && inViewport ? 'always' : 'never'}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => window.dispatchEvent(new Event('halo:webgl-lost')), { once: true });
        }}
      >
        <ScrollSync />
        {product.id === 'halo-h1' ? <CameraRig /> : <ProductCamera />}
        <ambientLight intensity={0.3} />
        <directionalLight position={[4, 5, 3]} intensity={1.6} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#9fc3ff" />
        <Environment files="/studio.hdr" background={false} />
        <Suspense fallback={null}>
          {product.id === 'halo-h1' ? <Headphones /> : (
            <ModelErrorBoundary key={product.id} fallback={<mesh><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#7fe3d1" metalness={0.5} roughness={0.3} /></mesh>}>
              <CatalogModel key={product.id} />
            </ModelErrorBoundary>
          )}
        </Suspense>
        {interactionEnabled && <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={3.2} maxDistance={9} enablePan={false} />}
        {quality.shadows && <ContactShadows position={[0, -1.35, 0]} opacity={0.35} scale={9} blur={2.6} far={3} />}
      </Canvas>
    </div>
  );
}
