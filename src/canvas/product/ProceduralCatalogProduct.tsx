import { useMemo } from 'react';
import { CatmullRomCurve3, Vector3 } from 'three';
import { useProduct } from '../../core/preferences/ProductContext';

/** Lightweight, interactive Three.js catalogue geometry for products without supplied GLBs. */
export default function ProceduralCatalogProduct() {
  const { product } = useProduct();
  const cableCurve = useMemo(() => new CatmullRomCurve3([
    new Vector3(-0.95, -0.05, 0), new Vector3(-0.95, 0.65, 0),
    new Vector3(-0.45, 0.95, 0), new Vector3(0.25, 0.9, 0),
    new Vector3(0.75, 0.55, 0), new Vector3(0.72, -0.2, 0),
    new Vector3(0.25, -0.65, 0), new Vector3(-0.45, -0.65, 0),
    new Vector3(-0.85, -0.35, 0),
  ], true), []);
  const dark = '#24272b';
  const light = '#e8e7e2';
  if (product.id === 'power-bank') return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.05, 0.82, 0.22]} />
        <meshStandardMaterial color={dark} metalness={0.35} roughness={0.32} />
      </mesh>
      <mesh position={[0.72, -0.48, 0.02]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.045, 0.045, 0.72, 16]} />
        <meshStandardMaterial color="#34383d" />
      </mesh>
      <mesh position={[-0.72, 0.12, 0.12]}>
        <boxGeometry args={[0.18, 0.1, 0.025]} />
        <meshStandardMaterial color="#9ba6af" metalness={0.7} />
      </mesh>
    </group>
  );
  if (product.id === 'usb-charger') return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.05, 1.1, 0.72]} />
        <meshStandardMaterial color={light} roughness={0.28} />
      </mesh>
      {[ -0.22, 0.22 ].map((x) => <mesh key={x} position={[x, 0.78, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.62, 20]} />
        <meshStandardMaterial color="#b8b9b8" metalness={0.75} roughness={0.22} />
      </mesh>)}
      <mesh position={[0, 0, 0.37]}>
        <boxGeometry args={[0.36, 0.12, 0.025]} />
        <meshStandardMaterial color="#c6c8c9" />
      </mesh>
    </group>
  );
  if (product.id === 'usb-drive') return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.42, 0.48, 0.3]} />
        <meshStandardMaterial color={dark} metalness={0.42} roughness={0.3} />
      </mesh>
      <mesh position={[0.86, 0, 0]}>
        <boxGeometry args={[0.42, 0.28, 0.18]} />
        <meshStandardMaterial color="#b9bec3" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[-0.52, 0.34, 0]}>
        <torusGeometry args={[0.2, 0.045, 12, 32]} />
        <meshStandardMaterial color="#6c737a" metalness={0.6} />
      </mesh>
    </group>
  );
  if (product.id === 'usb-cables') return (
    <group>
      <mesh position={[-0.48, 0, 0]} rotation={[0, 0, 0.08]}>
        <tubeGeometry args={[cableCurve, 80, 0.045, 10, true]} />
        <meshStandardMaterial color="#202327" roughness={0.55} />
      </mesh>
      <mesh position={[0.5, -0.08, -0.12]} rotation={[0, 0, 0.1]}>
        <torusGeometry args={[0.62, 0.045, 10, 64]} />
        <meshStandardMaterial color="#292d32" roughness={0.55} />
      </mesh>
      <mesh position={[-1.38, 0.1, 0]}>
        <boxGeometry args={[0.28, 0.13, 0.12]} />
        <meshStandardMaterial color="#9ba2a9" metalness={0.7} />
      </mesh>
      <mesh position={[1.2, -0.12, -0.12]}>
        <boxGeometry args={[0.24, 0.13, 0.12]} />
        <meshStandardMaterial color="#9ba2a9" metalness={0.7} />
      </mesh>
    </group>
  );
  return null;
}
