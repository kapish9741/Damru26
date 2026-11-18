// loads textures, models and sounds with one progress bar
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const manager = new THREE.LoadingManager();
const texLoader = new THREE.TextureLoader(manager);
const gltfLoader = new GLTFLoader(manager);
const cache = new Map();
let maxAniso = 4;

let maxSide = 0;

export function setAnisotropy(n) { maxAniso = n; }
// load pictures no bigger than n pixels on a side (0 = full size), to save memory on phones
export function setTextureLimit(n) { maxSide = n; }

function shrink(t, done = null) {
  const im = t.image, pic = im instanceof HTMLImageElement || (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap);
  const s = pic && maxSide / Math.max(im.width, im.height);
  if (!s || s >= 1) return;
  let c = done && done.get(im);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, c.width, c.height);
    if (done) done.set(im, c);
  }
  t.image = c;
  t.needsUpdate = true;
}

// the same for every picture inside a loaded model (people, the camel)
function shrinkModel(gltf) { shrinkScene(gltf.scene); return gltf; }

// ...and for any other picture in the scene that is still bigger than the limit
export function shrinkScene(root) {
  if (!maxSide) return;
  const done = new Map();
  root.traverse((o) => {
    for (const m of o.material ? [].concat(o.material) : []) {
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (m[k] && m[k].image) shrink(m[k], done);
    }
  });
}

// A texture from assets/textures
export function tex(name, { colour = true, repeat = true, flipY = true } = {}) {
  const key = name + (colour ? ':c' : ':d') + (flipY ? '' : ':nf');
  if (cache.has(key)) return cache.get(key);
  const t = texLoader.load('assets/textures/' + name, maxSide ? shrink : undefined);
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  t.flipY = flipY;
  cache.set(key, t);
  return t;
}

export function model(name) {
  if (window.RCR_EMBED_MODELS) {
    // hosts that cannot serve .glb files get each model as a small JS module holding base64
    const key = 'assets/models/' + name + '.js';
    manager.itemStart(key);
    const url = new URL('../' + key, import.meta.url).href;
    return import(url).then((m) => {
      const bin = atob(m.default);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return gltfLoader.parseAsync(bytes.buffer, 'assets/models/');
    }).then(shrinkModel).finally(() => manager.itemEnd(key));
  }
  return gltfLoader.loadAsync('assets/models/' + name).then(shrinkModel);
}

// raw bytes for the audio system (decoded later, after the player taps Start)
export function bytes(path) {
  manager.itemStart(path);
  return fetch(path).then((r) => r.arrayBuffer()).finally(() => manager.itemEnd(path));
}
