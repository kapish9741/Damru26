import * as THREE from 'three';
import { CAMEL } from './vehicles.js';

// A single draw on Low, where the campus does not render a shadow map.
export function contactShadows(scene, vehicles, bodies) {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot((x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1);
      pixels[(y * size + x) * 4 + 3] = Math.round(110 * Math.max(0, 1 - distance ** 2) ** 2);
    }
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const geometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geometry, material, vehicles.length + bodies.length + 1);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  scene.add(mesh);

  const matrix = new THREE.Matrix4(), scale = new THREE.Vector3();
  return (position, onFoot, jump) => {
    let count = 0;
    const place = (x, z, width, length, heading = 0) => {
      if ((x - position.x) ** 2 + (z - position.z) ** 2 > 65 ** 2) return;
      matrix.makeRotationY(heading);
      matrix.scale(scale.set(width, 1, length));
      matrix.setPosition(x, 0.108, z);
      mesh.setMatrixAt(count++, matrix);
    };
    if (onFoot) place(position.x, position.z, 1.05 + jump * 0.55, 0.85 + jump * 0.55);
    vehicles.forEach((v, i) => {
      const width = i === CAMEL ? 1.25 : v.spec.r * 2.6;
      const length = i === CAMEL ? 3.9 : width + v.spec.circles[0] - v.spec.circles[v.spec.circles.length - 1];
      place(v.pos.x, v.pos.z, width, length, v.heading);
    });
    for (const b of bodies) {
      if (b.mesh.visible) {
        const diameter = b.r * 3.3 + Math.min(0.45, Math.max(0, b.pos.y - b.r) * 0.2);
        place(b.pos.x, b.pos.z, diameter, diameter);
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  };
}
