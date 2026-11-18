// big Rajasthani kathputli (string puppets), as on the Damru '26 website
import * as THREE from 'three';
import { makeDhol } from './characters.js';

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.6, ...o });

// A painted wooden face
function faceTexture(kind) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = kind === 'dancer' ? '#f1c79a' : '#e2b07e';
  g.fillRect(0, 0, 256, 256);
  for (const s of [-1, 1]) {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(128 + s * 50, 112, 30, 18, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1b120c';
    g.beginPath(); g.arc(128 + s * 44, 112, 12, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#1b120c';
    g.beginPath(); g.ellipse(128 + s * 50, 112, 32, 20, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();  // kohl
    g.lineWidth = 7;
    g.beginPath(); g.arc(128 + s * 50, 92, 34, Math.PI * 1.15, Math.PI * 1.85); g.stroke();  // brows
  }
  g.fillStyle = '#c4202a';
  g.beginPath(); g.ellipse(128, 190, 22, 10, 0, 0, Math.PI * 2); g.fill();
  if (kind === 'drummer') {
    g.strokeStyle = '#1b120c'; g.lineWidth = 12; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 168); g.quadraticCurveTo(128 + s * 50, 162, 128 + s * 70, 140); g.stroke(); }
  } else {
    g.fillStyle = '#c4202a'; g.beginPath(); g.arc(128, 70, 7, 0, Math.PI * 2); g.fill();  // bindi
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// one puppet, about 3.6 m tall, its feet at the origin
export function makePuppet(kind, phase = 0) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const red = std({ color: 0xc81d2c, roughness: 0.5 }), gold = std({ color: 0xe8b22a, metalness: 0.5, roughness: 0.35 });
  const wood = std({ color: kind === 'dancer' ? 0xeec39a : 0xdcaa78, roughness: 0.55 });
  const white = std({ color: 0xf3ece0 }), green = std({ color: 0x1f8a52 }), black = std({ color: 0x1b1410 });
  // head and face
  const head = add(new THREE.SphereGeometry(0.3, 20, 16), wood, 0, 3.05, 0);
  head.scale.set(0.95, 1.12, 0.9);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.255, 24), std({ map: faceTexture(kind), roughness: 0.6 }));
  face.position.set(0, 3.03, 0.262); body.add(face);
  if (kind === 'drummer') {
    add(new THREE.TorusGeometry(0.29, 0.1, 10, 24).rotateX(Math.PI / 2), red, 0, 3.27, 0);  // the pagri
    add(new THREE.SphereGeometry(0.27, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 3.3, 0);
    add(new THREE.TorusGeometry(0.3, 0.025, 6, 24).rotateX(Math.PI / 2), gold, 0, 3.2, 0);
    const tail = add(new THREE.ConeGeometry(0.08, 0.5, 8), red, 0.2, 3.5, -0.12); tail.rotation.z = -0.6;  // the turra
  } else {
    add(new THREE.SphereGeometry(0.31, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), black, 0, 3.08, -0.02);  // hair
    const veil = add(new THREE.ConeGeometry(0.62, 1.7, 20, 1, true), std({ color: 0xff6a1a, side: THREE.DoubleSide, roughness: 0.7 }), 0, 2.55, -0.08);  // odhni
    veil.scale.set(1, 1, 0.55);
    add(new THREE.TorusGeometry(0.1, 0.02, 6, 16), gold, 0.27, 2.95, 0.02);  // earring
  }
  // body
  const torso = add(new THREE.CylinderGeometry(0.3, 0.36, 0.85, 16), kind === 'dancer' ? green : red, 0, 2.4, 0);
  torso.scale.z = 0.7;
  add(new THREE.TorusGeometry(0.36, 0.04, 6, 20).rotateX(Math.PI / 2), gold, 0, 2.0, 0);
  let skirt;
  if (kind === 'dancer') {
    skirt = add(new THREE.ConeGeometry(1.05, 1.9, 28, 1, true), std({ color: 0xc81d3a, side: THREE.DoubleSide }), 0, 1.0, 0);  // ghagra
    add(new THREE.TorusGeometry(1.03, 0.06, 6, 36).rotateX(Math.PI / 2), gold, 0, 0.06, 0, skirt);
    add(new THREE.TorusGeometry(0.62, 0.04, 6, 32).rotateX(Math.PI / 2), gold, 0, 0.55, 0, skirt);
  } else {
    skirt = add(new THREE.CylinderGeometry(0.38, 0.6, 1.2, 20, 1, true), std({ color: 0xf3ece0, side: THREE.DoubleSide }), 0, 1.35, 0);  // kurta
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.12, 0.1, 0.8, 10), white, s * 0.2, 0.45, 0);  // dhoti legs
      add(new THREE.BoxGeometry(0.18, 0.08, 0.34), black, s * 0.2, 0.04, 0.06);  // jootis
    }
    const dhol = makeDhol(); dhol.scale.setScalar(1.9); dhol.position.set(0, 1.75, 0.45); body.add(dhol);
  }
  // arms, swinging from the shoulders
  const arms = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.4, 2.75, 0); body.add(pivot);
    add(new THREE.CylinderGeometry(0.07, 0.06, 0.9, 10), kind === 'dancer' ? green : red, 0, -0.45, 0, pivot);
    add(new THREE.SphereGeometry(0.09, 10, 8), wood, 0, -0.93, 0, pivot);
    if (kind === 'dancer') for (let k = 0; k < 3; k++) add(new THREE.TorusGeometry(0.075, 0.015, 5, 14).rotateX(Math.PI / 2), gold, 0, -0.75 - k * 0.05, 0, pivot);
    else add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 5), std({ color: 0x8a5a2a }), 0, -1.1, 0.12, pivot);  // the stick
    return pivot;
  });
  // strings from the hands, head and shoulders up to the wooden control bar
  const bar = add(new THREE.BoxGeometry(1.3, 0.08, 0.08), std({ color: 0x7a4a22 }), 0, 9.2, 0, root);
  add(new THREE.BoxGeometry(0.08, 0.08, 0.9), std({ color: 0x7a4a22 }), 0, 9.2, 0, root);
  const strMat = new THREE.LineBasicMaterial({ color: 0xf2e8d0, transparent: true, opacity: 0.7 });
  const strGeo = new THREE.BufferGeometry();
  strGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 6), 3));
  const strings = new THREE.LineSegments(strGeo, strMat);
  strings.frustumCulled = false;
  root.add(strings);
  const tmp = new THREE.Vector3();
  const update = (t) => {
    const tt = t + phase;
    body.position.y = 0.12 * Math.abs(Math.sin(tt * 2.2));  // a hop on every beat
    body.rotation.z = 0.06 * Math.sin(tt * 1.1);
    if (kind === 'dancer') {
      body.rotation.y = 0.5 * Math.sin(tt * 0.8);
      skirt.rotation.y = tt * 1.5;
      arms[0].rotation.z = -2.2 - 0.5 * Math.sin(tt * 2.2); arms[1].rotation.z = 2.2 + 0.5 * Math.sin(tt * 2.2 + 1.2);
      arms[0].rotation.x = arms[1].rotation.x = -0.3;
    } else {
      body.rotation.y = 0.15 * Math.sin(tt * 0.6);
      const a = Math.max(0, Math.sin(tt * 8)), b = Math.max(0, Math.sin(tt * 8 + Math.PI));
      arms[0].rotation.x = -0.9 - 0.5 * a; arms[1].rotation.x = -0.9 - 0.5 * b;
      arms[0].rotation.z = -0.25; arms[1].rotation.z = 0.25;
    }
    bar.rotation.z = body.rotation.z * 1.5;
    root.updateMatrixWorld(true);
    // string ends: hands, head and shoulders, up to the bar
    const P = strGeo.attributes.position.array;
    const ends = [];
    for (const arm of arms) { tmp.set(0, -0.93, 0); arm.localToWorld(tmp); root.worldToLocal(tmp); ends.push(tmp.clone()); }
    ends.push(new THREE.Vector3(0, body.position.y + 3.42, 0), new THREE.Vector3(-0.38, body.position.y + 2.85, 0), new THREE.Vector3(0.38, body.position.y + 2.85, 0));
    const tops = [[-0.65, 0], [0.65, 0], [0, 0], [-0.3, -0.4], [0.3, -0.4]];
    for (let i = 0; i < 5; i++) {
      const e = ends[i];
      P[i * 6] = e.x; P[i * 6 + 1] = e.y; P[i * 6 + 2] = e.z;
      P[i * 6 + 3] = tops[i][0]; P[i * 6 + 4] = 9.2; P[i * 6 + 5] = tops[i][1];
    }
    strGeo.attributes.position.needsUpdate = true;
  };
  root.updateMatrixWorld(true);
  update(0);
  return { group: root, update };
}
