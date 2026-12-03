import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { useQualitySettings } from '../core/preferences/QualityContext';
import { useProduct } from '../core/preferences/ProductContext';
import ProductCamera from './ProductCamera';
import ScrollSync from './ScrollSync';
import Headphones from './product/Headphones';
import CatalogModel from './product/CatalogModel';
import ModelErrorBoundary from './product/ModelErrorBoundary';
import HighQualityPost from './HighQualityPost';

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
        <ProductCamera />
        {/* Three-point studio rig: soft key, cool fill and restrained rim. */}
        <ambientLight intensity={0.22} />
        <directionalLight name="studio-key" position={[4.5, 6, 5]} intensity={2.15} color="#fff1df" castShadow />
        <directionalLight name="studio-fill" position={[-5, 1.8, 3]} intensity={0.72} color="#b9d5ff" />
        <pointLight name="studio-rim" position={[0.5, 3.5, -4.5]} intensity={1.35} color="#a7fff0" distance={12} />
        <Environment files="/studio.hdr" background={false} />
        <Suspense fallback={null}>
          {product.id === 'halo-h1' ? <Headphones /> : (
            <ModelErrorBoundary key={product.id} fallback={<mesh><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#7fe3d1" metalness={0.5} roughness={0.3} /></mesh>}>
              <CatalogModel key={product.id} />
            </ModelErrorBoundary>
          )}
        </Suspense>
        {interactionEnabled && <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={3.2} maxDistance={9} enablePan={false} />}
        {quality.shadows && <ContactShadows position={[0, -1.35, 0]} opacity={0.38} scale={9} blur={2.8} far={3.2} />}
        {quality.tier === 'high' && <HighQualityPost />}
      </Canvas>
      {interactionEnabled && <div className="orbit-hint" role="status"><span className="orbit-hint__icon" aria-hidden="true">↔</span> Drag to rotate · Scroll to zoom</div>}
    </div>
  );
}
