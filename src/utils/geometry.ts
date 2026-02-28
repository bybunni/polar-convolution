import * as THREE from 'three';

/**
 * Generates a spherical wedge geometry representing a 3D convolution kernel
 * over polar coordinates.
 */
export function createPolarVolumeGeometry(
  azMinDeg: number, azMaxDeg: number,
  elMinDeg: number, elMaxDeg: number,
  rMin: number, rMax: number,
  azSegments = 32, elSegments = 32
) {
  // Convert deg to radians
  const d2r = Math.PI / 180;
  const azMin = azMinDeg * d2r;
  const azMax = azMaxDeg * d2r;
  const elMin = elMinDeg * d2r;
  const elMax = elMaxDeg * d2r;

  const positions: number[] = [];
  const indices: number[] = [];

  // Helper to map (r, az, el) to Cartesian (x, y, z)
  const getPos = (r: number, az: number, el: number) => {
    return [
      r * Math.cos(el) * Math.sin(az),
      r * Math.sin(el),
      r * Math.cos(el) * Math.cos(az)
    ];
  };

  // We have 6 faces to build. For a smooth wedge, the outer and inner faces are curved,
  // and the 4 side faces are flat-ish (connecting edges).
  // Actually, we can just build a 3x3 array of grids (r, az, el).
  // Inner face (r = rMin) and Outer face (r = rMax)
  // Let's create a single function for a curved grid face given constant axis.

  // Instead of building complex faces, let's just generate all the vertices in a 3D grid
  // and construct the 6 boundary faces.
  // Vertices array shape will be [2][elSegments+1][azSegments+1] (r x el x az)
  
  const vIndex = (rIdx: number, elIdx: number, azIdx: number) => {
    return rIdx * ((elSegments + 1) * (azSegments + 1)) + 
           elIdx * (azSegments + 1) + 
           azIdx;
  };

  // Generate all vertices
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const r = rIdx === 0 ? rMin : rMax;
    for (let elIdx = 0; elIdx <= elSegments; elIdx++) {
      const el = elMin + (elIdx / elSegments) * (elMax - elMin);
      for (let azIdx = 0; azIdx <= azSegments; azIdx++) {
        const az = azMin + (azIdx / azSegments) * (azMax - azMin);
        const [x, y, z] = getPos(r, az, el);
        positions.push(x, y, z);
      }
    }
  }

  // Generate faces (triangles)
  const addQuad = (i0: number, i1: number, i2: number, i3: number) => {
    indices.push(i0, i1, i2);
    indices.push(i0, i2, i3);
  };

  // 1. Inner Face (rIdx = 0)
  for (let elIdx = 0; elIdx < elSegments; elIdx++) {
    for (let azIdx = 0; azIdx < azSegments; azIdx++) {
      const i0 = vIndex(0, elIdx, azIdx);
      const i1 = vIndex(0, elIdx + 1, azIdx);
      const i2 = vIndex(0, elIdx + 1, azIdx + 1);
      const i3 = vIndex(0, elIdx, azIdx + 1);
      addQuad(i0, i3, i2, i1); // winding order inward
    }
  }

  // 2. Outer Face (rIdx = 1)
  for (let elIdx = 0; elIdx < elSegments; elIdx++) {
    for (let azIdx = 0; azIdx < azSegments; azIdx++) {
      const i0 = vIndex(1, elIdx, azIdx);
      const i1 = vIndex(1, elIdx + 1, azIdx);
      const i2 = vIndex(1, elIdx + 1, azIdx + 1);
      const i3 = vIndex(1, elIdx, azIdx + 1);
      addQuad(i0, i1, i2, i3); // winding order outward
    }
  }

  // 3. Bottom Face (elIdx = 0)
  for (let azIdx = 0; azIdx < azSegments; azIdx++) {
    const i0 = vIndex(0, 0, azIdx);
    const i1 = vIndex(1, 0, azIdx);
    const i2 = vIndex(1, 0, azIdx + 1);
    const i3 = vIndex(0, 0, azIdx + 1);
    addQuad(i0, i3, i2, i1);
  }

  // 4. Top Face (elIdx = elSegments)
  for (let azIdx = 0; azIdx < azSegments; azIdx++) {
    const i0 = vIndex(0, elSegments, azIdx);
    const i1 = vIndex(1, elSegments, azIdx);
    const i2 = vIndex(1, elSegments, azIdx + 1);
    const i3 = vIndex(0, elSegments, azIdx + 1);
    addQuad(i0, i1, i2, i3);
  }

  // 5. Left Face (azIdx = 0)
  for (let elIdx = 0; elIdx < elSegments; elIdx++) {
    const i0 = vIndex(0, elIdx, 0);
    const i1 = vIndex(1, elIdx, 0);
    const i2 = vIndex(1, elIdx + 1, 0);
    const i3 = vIndex(0, elIdx + 1, 0);
    addQuad(i0, i1, i2, i3);
  }

  // 6. Right Face (azIdx = azSegments)
  for (let elIdx = 0; elIdx < elSegments; elIdx++) {
    const i0 = vIndex(0, elIdx, azSegments);
    const i1 = vIndex(1, elIdx, azSegments);
    const i2 = vIndex(1, elIdx + 1, azSegments);
    const i3 = vIndex(0, elIdx + 1, azSegments);
    addQuad(i0, i3, i2, i1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}
