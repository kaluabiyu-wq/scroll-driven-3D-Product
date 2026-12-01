import { Html } from '@react-three/drei';
import type { ProductHotspot } from '../../config/products';

/** Accessible, clickable information pins anchored to named product features. */
export default function ProductHotspots({ items }: { items: ProductHotspot[] }) {
  return (
    <group>
      {items.map((spot) => (
        <Html key={spot.id} position={spot.position} center distanceFactor={7}>
          <details className="model-hotspot">
            <summary aria-label={`More about ${spot.label}`}>+</summary>
            <span><strong>{spot.label}</strong>{spot.detail}</span>
          </details>
        </Html>
      ))}
    </group>
  );
}
