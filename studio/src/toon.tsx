import { useMemo } from "react";
import * as THREE from "three";

// Shared cel-shading helpers: a 3-step toon ramp + inverted-hull outlines.

export const useToonRamp = () =>
  useMemo(() => {
    const data = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);

type V3 = [number, number, number];

// A mesh drawn twice: once cel-shaded, once as a slightly bigger black back-face
// shell, which reads as a cartoon ink outline.
export const Part: React.FC<{
  geo: () => React.ReactNode;
  color: string;
  ramp: THREE.Texture;
  position?: V3;
  rotation?: V3;
  scale?: V3 | number;
  outline?: number;
}> = ({ geo, color, ramp, position, rotation, scale, outline = 1.06 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh>
      {geo()}
      <meshToonMaterial color={color} gradientMap={ramp} />
    </mesh>
    {outline > 0 && (
      <mesh scale={outline}>
        {geo()}
        <meshBasicMaterial color="#141020" side={THREE.BackSide} />
      </mesh>
    )}
  </group>
);

// Soft blob shadow on the floor.
export const BlobShadow: React.FC<{ position: V3; size: number; opacity?: number }> = ({
  position,
  size,
  opacity = 0.28,
}) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[size, 40]} />
    <meshBasicMaterial color="#000" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);
