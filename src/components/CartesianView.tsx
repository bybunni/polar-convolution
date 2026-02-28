import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Edges, Text } from '@react-three/drei';
import type { ConvolutionBounds } from '../types';

interface CartesianViewProps {
  bounds: ConvolutionBounds;
}

export default function CartesianView({ bounds }: CartesianViewProps) {
  // The full domain dimensions
  // Azimuth: [-180, 180] -> Width 360
  // Elevation: [-90, 90] -> Height 180
  // Range: [0, 1] -> Depth 1 (we scale it up visually for better proportions)

  // Scale factors to make the visuals fit reasonably in the view
  const scaleAz = 1 / 60; // 360 wide -> 6 units wide
  const scaleEl = 1 / 60; // 180 high -> 3 units high
  const scaleR = 3;       // 1 deep -> 3 units deep

  const fullWidth = 360 * scaleAz;
  const fullHeight = 180 * scaleEl;
  const fullDepth = 1 * scaleR;

  // Selected sub-region dimensions
  const selWidth = (bounds.azMax - bounds.azMin) * scaleAz;
  const selHeight = (bounds.elMax - bounds.elMin) * scaleEl;
  const selDepth = (bounds.rMax - bounds.rMin) * scaleR;

  // Selected sub-region center
  const cx = ((bounds.azMax + bounds.azMin) / 2) * scaleAz;
  const cy = ((bounds.elMax + bounds.elMin) / 2) * scaleEl;
  // Range is 0 to 1 normally, so mapping its center:
  const cz = ((bounds.rMax + bounds.rMin) / 2) * scaleR - (fullDepth / 2); 
  // Wait, let's keep Z centered at 0 for the whole volume, so Range [0,1] maps to [-fullDepth/2, fullDepth/2].
  
  return (
    <Canvas camera={{ position: [5, 4, 8], fov: 45 }}>
      <color attach="background" args={['#222']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 10]} intensity={1} />
      
      {/* The full domain outline */}
      <Box args={[fullWidth, fullHeight, fullDepth]} position={[0, 0, 0]}>
        <meshBasicMaterial visible={false} />
        <Edges color="gray" linewidth={2} />
      </Box>

      {/* Origin/Axes markers for context */}
      <axesHelper args={[2]} />

      {/* The highlighted convolution domain */}
      <Box args={[selWidth, selHeight, selDepth]} position={[cx, cy, cz]}>
        <meshPhysicalMaterial 
          color="#00ffff" 
          transparent 
          opacity={0.6}
          roughness={0.1}
          metalness={0.2}
          side={2} // THREE.DoubleSide
        />
        <Edges color="#ffffff" linewidth={1} />
      </Box>

      {/* Labels */}
      <Text position={[0, fullHeight / 2 + 0.5, 0]} fontSize={0.3} color="white">
        Elevation [-90, +90]
      </Text>
      <Text position={[fullWidth / 2 + 1, 0, 0]} fontSize={0.3} color="white" rotation={[0, 0, 0]}>
        Azimuth [-180, +180]
      </Text>

      <OrbitControls makeDefault />
    </Canvas>
  );
}
