import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, Edges } from '@react-three/drei';
import * as THREE from 'three';
import type { ConvolutionBounds } from '../types';
import { createPolarVolumeGeometry } from '../utils/geometry';

interface SphericalViewProps {
  bounds: ConvolutionBounds;
}

export default function SphericalView({ bounds }: SphericalViewProps) {
  // Constant scale so we match Cartesian view limits if we want, or just a default radius 3
  const MAX_RADIUS = 3;

  // We convert the [0, 1] range into [0, 3] radius physical volume
  const rMinScaled = bounds.rMin * MAX_RADIUS;
  const rMaxScaled = bounds.rMax * MAX_RADIUS;

  const volumeGeometry = useMemo(() => {
    // Re-generate geometry when bounds change
    if (Math.abs(bounds.azMax - bounds.azMin) < 0.1 || 
        Math.abs(bounds.elMax - bounds.elMin) < 0.1 || 
        Math.abs(rMaxScaled - rMinScaled) < 0.01) {
      // Return empty geometry if the volume is practically zero
      return new THREE.BufferGeometry();
    }

    return createPolarVolumeGeometry(
      bounds.azMin + bounds.azOffset, bounds.azMax + bounds.azOffset,
      bounds.elMin + bounds.elOffset, bounds.elMax + bounds.elOffset,
      rMinScaled + (bounds.rOffset * MAX_RADIUS), rMaxScaled + (bounds.rOffset * MAX_RADIUS),
      32, 32
    );
  }, [
    bounds.azMin, bounds.azMax, 
    bounds.elMin, bounds.elMax, 
    rMinScaled, rMaxScaled,
    bounds.azOffset, bounds.elOffset, bounds.rOffset
  ]);

  return (
    <Canvas camera={{ position: [5, 4, 8], fov: 45 }}>
      <color attach="background" args={['#222']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1} />

      {/* Origin/Axes markers */}
      <axesHelper args={[2]} />

      {/* A faint wireframe sphere showing the max range boundary */}
      <Sphere args={[MAX_RADIUS, 32, 16]}>
        <meshBasicMaterial 
          color="#555" 
          wireframe 
          transparent 
          opacity={0.15} 
        />
      </Sphere>

      {/* The dynamically generated physical volume mapped from polar coordinates */}
      {volumeGeometry.attributes.position && volumeGeometry.attributes.position.count > 0 && (
        <mesh geometry={volumeGeometry}>
          <meshPhysicalMaterial 
            color="#ff00ff" 
            transparent 
            opacity={0.6}
            roughness={0.1}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
          <Edges geometry={volumeGeometry} color="#ffffff" linewidth={1} threshold={15} />
        </mesh>
      )}

      <OrbitControls makeDefault />
    </Canvas>
  );
}
