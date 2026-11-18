// people: player + students around campus (Ready Player Me body, Michelle and the other women)
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { model, tex } from './assets.js';

const norm = (n) => n.replace(/^mixamorig:?/, '');
const LIMB_CHILD = {
  LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand',
  RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand',
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot',
};

function bonesOf(root) {
  const m = {};
  // the slim animation file keeps the rig as plain nodes, so match by name too
  root.traverse((o) => { if (o.isBone || /^mixamorig/.test(o.name)) m[norm(o.name)] = o; });
  return m;
}
const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o) => o.getWorldPosition(new THREE.Vector3());

function yawOf(B) {
  const left = wp(B.LeftUpLeg).sub(wp(B.RightUpLeg));
  const f = new THREE.Vector3().crossVectors(left, new THREE.Vector3(0, 1, 0));
  return Math.atan2(f.x, f.z);
}

// A relaxed standing idle made from the rest pose
function standIdle(root) {
  root.updateMatrixWorld(true);
  const B = bonesOf(root);
  const all = [];
  root.traverse((o) => { if (o.isBone) all.push(o); });
  const rest = new Map(all.map((b) => [b, b.quaternion.clone()]));
  const restHips = B.Hips.position.clone();
  // turn a bone in world space so the direction to its child points along `dir`
  const aim = (bone, child, dir) => {
    const from = wp(child).sub(wp(bone)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(from, dir.clone().normalize());
    const world = q.multiply(wq(bone));
    bone.quaternion.copy(wq(bone.parent).invert().multiply(world));
    root.updateMatrixWorld(true);
  };
  // which way is the person facing, and which way is their left
  const left = wp(B.LeftUpLeg).sub(wp(B.RightUpLeg)).setY(0).normalize();
  const fwd = new THREE.Vector3().crossVectors(left, new THREE.Vector3(0, 1, 0)).normalize();
  const down = new THREE.Vector3(0, -1, 0);
  for (const [side, s] of [['Left', 1], ['Right', -1]]) {
    const arm = B[side + 'Arm'], fore = B[side + 'ForeArm'], hand = B[side + 'Hand'];
    if (!arm || !fore || !hand) continue;
    aim(arm, fore, down.clone().addScaledVector(left, 0.16 * s).addScaledVector(fwd, 0.04));
    aim(fore, hand, down.clone().addScaledVector(left, 0.05 * s).addScaledVector(fwd, 0.32));
  }
  const pose = new Map(all.map((b) => [b, b.quaternion.clone()]));
  const T = 6, N = 61, times = new Float32Array(N);
  const qv = new Map(all.map((b) => [b, new Float32Array(N * 4)]));
  const pv = new Float32Array(N * 3);
  const tmp = new THREE.Quaternion(), e = new THREE.Euler();
  for (let f = 0; f < N; f++) {
    const t = (f / (N - 1)) * T, w = (t / T) * Math.PI * 2;
    times[f] = t;
    for (const b of all) pose.get(b).toArray(qv.get(b), f * 4);
    const add = (bone, x, y, z) => {
      if (!bone) return;
      const q = new THREE.Quaternion().fromArray(qv.get(bone), f * 4);
      q.multiply(tmp.setFromEuler(e.set(x, y, z))).toArray(qv.get(bone), f * 4);
    };
    const breath = Math.sin(w * 2);  // two breaths per loop
    add(B.Spine1, 0.012 * breath, 0, 0);
    add(B.Spine2, 0.014 * breath, 0, 0);
    add(B.Neck, -0.01 * breath, 0, 0);
    add(B.Head, 0, 0.16 * Math.sin(w + 0.6) * Math.max(0, Math.sin(w * 0.5)), 0.02 * Math.sin(w));
    add(B.Hips, 0, 0, 0.012 * Math.sin(w));  // weight shifts from foot to foot
    add(B.LeftUpLeg, 0, 0, -0.012 * Math.sin(w));
    add(B.RightUpLeg, 0, 0, -0.012 * Math.sin(w));
    add(B.LeftArm, 0.03 * breath, 0, 0);
    add(B.RightArm, 0.03 * breath, 0, 0);
    const hp = restHips.clone();
    hp.y -= Math.abs(restHips.y) * 0.002 * (1 + breath);
    hp.toArray(pv, f * 3);
  }
  for (const b of all) b.quaternion.copy(rest.get(b));
  root.updateMatrixWorld(true);
  const tracks = all.map((b) => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, qv.get(b)));
  tracks.push(new THREE.VectorKeyframeTrack(B.Hips.name + '.position', times, pv));
  return new THREE.AnimationClip('Idle', T, tracks);
}

// bakes source clips onto the target skeleton
function retarget(srcRoot, tgtRoot, clips, names, fps = 30) {
  srcRoot.updateMatrixWorld(true);
  tgtRoot.updateMatrixWorld(true);
  const S = bonesOf(srcRoot), T = bonesOf(tgtRoot);
  // face the same way
  srcRoot.rotation.y += yawOf(T) - yawOf(S);
  srcRoot.updateMatrixWorld(true);
  const k = wp(T.Hips).y / wp(S.Hips).y;

  const tgtList = [];
  tgtRoot.traverse((o) => { if (o.isBone) tgtList.push(o); });
  const restS = {}, restT = {}, corr = {};
  for (const name in T) {
    if (!S[name]) continue;
    restS[name] = wq(S[name]);
    restT[name] = wq(T[name]);
    corr[name] = new THREE.Quaternion();
    const child = LIMB_CHILD[name];
    if (child && S[child] && T[child]) {
      const dS = wp(S[child]).sub(wp(S[name])).normalize();
      const dT = wp(T[child]).sub(wp(T[name])).normalize();
      corr[name].setFromUnitVectors(dT, dS);
    }
  }
  const hipsRestS = wp(S.Hips), hipsRestT = wp(T.Hips);
  const hipsParentInv = T.Hips.parent.matrixWorld.clone().invert();
  const parentRest = new Map();
  for (const b of tgtList) parentRest.set(b, wq(b.parent));

  const mixer = new THREE.AnimationMixer(srcRoot);
  const out = {};
  for (const name of names) {
    const clip = clips.find((c) => c.name === name);
    if (!clip) continue;
    mixer.stopAllAction();
    const action = mixer.clipAction(clip);
    action.reset().play();
    const frames = Math.max(2, Math.round(clip.duration * fps) + 1);
    const times = new Float32Array(frames);
    const qv = {}, prev = {};
    for (const b of tgtList) if (restS[norm(b.name)]) qv[b.name] = new Float32Array(frames * 4);
    const pv = new Float32Array(frames * 3);
    const world = new Map();
    for (let f = 0; f < frames; f++) {
      const t = Math.min(clip.duration, f / fps);
      times[f] = t;
      mixer.setTime(t);
      srcRoot.updateMatrixWorld(true);
      world.clear();
      for (const b of tgtList) {
        const n = norm(b.name);
        const pw = world.get(b.parent) || parentRest.get(b);
        let w;
        if (restS[n]) {
          const delta = wq(S[n]).multiply(restS[n].clone().invert());
          w = delta.multiply(corr[n]).multiply(restT[n]);
          const local = pw.clone().invert().multiply(w);
          const p = prev[b.name];
          if (p && p.dot(local) < 0) local.set(-local.x, -local.y, -local.z, -local.w);
          prev[b.name] = local;
          local.toArray(qv[b.name], f * 4);
        } else {
          w = pw.clone().multiply(b.quaternion);
        }
        world.set(b, w);
      }
      const d = wp(S.Hips).sub(hipsRestS).multiplyScalar(k);
      const hp = hipsRestT.clone().add(d).applyMatrix4(hipsParentInv);
      hp.toArray(pv, f * 3);
    }
    const tracks = [];
    for (const b of tgtList) if (qv[b.name]) tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, qv[b.name]));
    tracks.push(new THREE.VectorKeyframeTrack(T.Hips.name + '.position', times, pv));
    out[name] = new THREE.AnimationClip(name, clip.duration, tracks);
  }
  mixer.stopAllAction();
  return out;
}

// outfits: [top colour, bottom colour, skin tint, beard]
const OUTFITS = [
  [0xf2efe8, 0x2c3e5c, 0xf4e6da, true],  // the player: white jacket, dark jeans
  [0x7d1a22, 0x2a2a2e, 0xead6c6, false],  // maroon
  [0x2f6fae, 0xd8cfbf, 0xfff0e4, false],  // blue, beige chinos
  [0xe2b33c, 0x34495e, 0xe2cbb8, true],  // mustard
  [0x3a3d42, 0x4a5d7a, 0xf6e4d6, false],  // charcoal
  [0x4f7f52, 0x2b2b2b, 0xe8d2c0, true],  // olive
  [0xd9d4c8, 0x6b4f3a, 0xfaeadc, false],  // cream, brown trousers
  [0xa33c2e, 0x3d4c63, 0xe0c8b6, false],  // rust
  [0x1f2a44, 0x8f8f8a, 0xf0dccc, true],  // navy, grey trousers
];

// the women, each her own person with her own face
const WOMEN = [
  { file: 'w_avaturn.glb', skin: 0xf0d6c2, hair: 0x6a4a3c, skinMats: ['Head', 'Body'], hairMats: ['avaturn_hair_0_material', 'avaturn_hair_1_material'], clothes: ['avaturn_look_0_material'], crowd: true },
  { file: 'w_brunette.glb', skin: 0xe8c8ae, hair: null, skinMats: ['Wolf3D_Skin', 'Wolf3D_Body'], hairMats: ['Wolf3D_Hair'], clothes: ['Wolf3D_Outfit_Top'], crowd: true },
  { file: 'w_gf.glb', skin: 0xeccab0, hair: 0x2c2224, skinMats: ['Wolf3D_Skin', 'Wolf3D_Body'], hairMats: ['Wolf3D_Hair'], clothes: ['Wolf3D_Outfit_Top'], crowd: true },
  { file: 'w_mpfb.glb', skin: 0xe2bfa3, hair: 0x4a3326, skinMats: ['Human.body'], hairMats: ['Human.ponytail01'], clothes: ['Human.female_casualsuit01'], shoes: 0xf2f2f2, crowd: false },
  { file: 'Michelle.glb', michelle: true, crowd: true },
];

export async function loadPeople() {
  const [rpm, soldier, mich, srcAgain, ...womenGltf] = await Promise.all([model('readyplayer.me.glb'), model('anims.glb'), model('Michelle.glb'), model('anims.glb'),
    ...WOMEN.filter((w) => !w.michelle).map((w) => model(w.file))]);
  const manClips = retarget(soldier.scene, rpm.scene, soldier.animations, ['Idle', 'Walk', 'Run']);
  // Michelle's own rig is upright
  const girlClips = retarget(srcAgain.scene, mich.scene, srcAgain.animations, ['Idle', 'Walk', 'Run']);
  girlClips.Dance = mich.animations.find((a) => a.name === 'SambaDance');
  // the source idle is a crouched ready stance
  manClips.Seat = manClips.Idle;
  girlClips.Seat = girlClips.Idle;
  manClips.Idle = standIdle(rpm.scene);
  // the men dance too
  const samba = retarget(SkeletonUtils.clone(mich.scene), rpm.scene, mich.animations, ['SambaDance']).SambaDance;
  if (samba) manClips.Dance = samba;
  girlClips.Idle = standIdle(mich.scene);

  // shorten the long jacket tails to a waist-length jacket (shared geometry, done once)
  rpm.scene.traverse((o) => {
    if (o.isMesh && o.material.name === 'Wolf3D_Outfit_Top') {
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0.9) pos.setY(i, 0.9 + (pos.getY(i) - 0.9) * 0.12);
      pos.needsUpdate = true;
    }
  });
  const topMap = tex('man_top.jpg', { flipY: false, repeat: false });
  const botMap = tex('man_bottom.jpg', { flipY: false, repeat: false });

  const rpmHeight = new THREE.Box3().setFromObject(rpm.scene).getSize(new THREE.Vector3()).y;
  const michHeight = new THREE.Box3().setFromObject(mich.scene).getSize(new THREE.Vector3()).y;

  function prep(root) {
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        // skinned bounds come from the bind pose
        if (o.isSkinnedMesh) {
          o.computeBoundingSphere();
          o.boundingSphere.radius *= 1.6;
        }
      }
    });
  }

  // A man in outfit i (0 is the player)
  // short dark hair
  rpm.scene.updateMatrixWorld(true);
  let headBone = null;
  rpm.scene.traverse((o) => { if (o.isBone && o.name === 'Head') headBone = o; });
  const hairStyles = [0, 1, 2].map((style) => {
    const g = new THREE.SphereGeometry(1, 40, 28);
    const p = g.attributes.position, v = new THREE.Vector3();
    const c = new THREE.Vector3(0, 1.738, 0.008), r = new THREE.Vector3(0.104, 0.118, 0.126);
    const vol = [1.0, 1.05, 1.1][style];
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k);
      const front = THREE.MathUtils.smoothstep(v.z, -0.1, 0.75);
      const side = Math.abs(v.x);
      const hairline = 1.775 + 0.012 * front - 0.11 * (1 - front) * (1 - side * 0.35);
      const top = THREE.MathUtils.smoothstep(v.y, 0.1, 1);
      const bump = 1 + (vol - 1) * top + 0.012 * Math.sin(v.x * 23 + v.z * 17) * Math.sin(v.y * 19);
      let x = c.x + r.x * v.x * bump, y = c.y + r.y * v.y * bump, z = c.z + r.z * v.z * bump;
      if (y < hairline) { x = c.x + r.x * v.x * 0.8; y = c.y + r.y * v.y * 0.8; z = c.z + r.z * v.z * 0.8; }
      p.setXYZ(k, x, y, z);
    }
    g.computeVertexNormals();
    if (headBone) g.applyMatrix4(headBone.matrixWorld.clone().invert());
    return g;
  });
  // a Punjabi pagg (turban)
  const turbanGeo = (() => {
    const g = new THREE.SphereGeometry(1, 72, 48);
    const p = g.attributes.position, v = new THREE.Vector3();
    const shade = new Float32Array(p.count * 3);
    const c = new THREE.Vector3(0, 1.752, -0.008), r = new THREE.Vector3(0.116, 0.122, 0.134);
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k);
      const front = THREE.MathUtils.smoothstep(v.z, -0.3, 0.9);
      const up = Math.max(0, v.y);
      // neat layers wound diagonally, rising to the front and meeting in a V over the forehead
      const band = v.y * 1.2 - Math.abs(v.x) * 0.6 * front + front * 0.3;
      const ridge = Math.pow(0.5 + 0.5 * Math.sin(band * 17), 2);
      const fold = 1 + 0.018 * ridge * THREE.MathUtils.smoothstep(v.y, -0.35, 0.3);
      shade[k * 3] = shade[k * 3 + 1] = shade[k * 3 + 2] = 0.7 + 0.3 * ridge;
      const flare = 1 + 0.07 * up;
      let x = c.x + r.x * v.x * fold * flare, z = c.z + r.z * v.z * fold * flare;
      let y = c.y + r.y * v.y * (1 + 0.5 * up);
      if (y > 1.88) y = 1.88 + (y - 1.88) * 0.3;  // a flat crown
      const peak = Math.pow(front, 2.5) * Math.exp(-Math.pow(v.x / 0.16, 2)) * up;
      y += 0.06 * peak; z += 0.012 * peak;  // the sharp front peak
      const edge = 1.716 + 0.06 * front - 0.01 * front * Math.exp(-Math.pow(v.x / 0.05, 2));  // forehead (with a V)
      if (y < edge) { x = c.x + r.x * v.x * 0.78; y = c.y + r.y * v.y * 0.78; z = c.z + r.z * v.z * 0.78; }
      p.setXYZ(k, x, y, z);
    }
    g.setAttribute('color', new THREE.BufferAttribute(shade, 3));
    g.computeVertexNormals();
    if (headBone) g.applyMatrix4(headBone.matrixWorld.clone().invert());
    return g;
  })();
  // a full, groomed beard
  let faceMesh = null;
  rpm.scene.traverse((o) => { if (o.isMesh && o.material.name === 'Wolf3D_Skin') faceMesh = o; });
  const beardGeo = (() => {
    if (!faceMesh || !headBone) return null;
    const src = faceMesh.geometry, P = src.attributes.position, N = src.attributes.normal;
    const m = faceMesh.matrixWorld, nm = new THREE.Matrix3().getNormalMatrix(m);
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    const inBeard = (x, y, z) => {
      const ax = Math.abs(x);
      if (z < -0.015 || y < 1.574) return false;
      if (y < 1.6 && z < 0.025) return false;  // not down the throat
      const top = ax < 0.034 ? 1.676 : Math.min(1.742, 1.676 + (ax - 0.034) * 1.15);  // rising to the sideburns
      if (y > top) return false;
      if (ax > 0.05 && y > 1.69 && z > 0.085) return false;  // clear of the cheekbones
      if (ax < 0.03 && y > 1.643 && y < 1.669 && z > 0.1) return false;  // the lips
      return true;
    };
    const out = [], shade = [];
    const tri = (a, b, c) => {
      const pts = [a, b, c].map((i) => v.fromBufferAttribute(P, i).applyMatrix4(m).clone());
      if (!pts.every((q) => inBeard(q.x, q.y, q.z))) return;
      [a, b, c].forEach((i, k) => {
        n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        const q = pts[k], lift = 0.006 + 0.003 * (0.5 + 0.5 * Math.sin(q.x * 410 + q.y * 530));
        out.push(q.x + n.x * lift, q.y + n.y * lift, q.z + n.z * lift);
        const g = 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(q.x * 900 - q.y * 700));
        shade.push(g, g, g);
      });
    };
    if (src.index) { const I = src.index; for (let i = 0; i < I.count; i += 3) tri(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
    else for (let i = 0; i < P.count; i += 3) tri(i, i + 1, i + 2);
    if (!out.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
    g.computeVertexNormals();
    g.applyMatrix4(headBone.matrixWorld.clone().invert());
    return g;
  })();
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x1c1510, roughness: 0.92, vertexColors: true, side: THREE.DoubleSide });
  const hairColours = [0x15110e, 0x1d1712, 0x0f0d0c, 0x2a1f17];
  const hairMats = hairColours.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.0 }));

  // look (optional)
  function man(i = 0, height = 1.76, look = null) {
    const [top, bottom, skin, beard] = look ? [look.top, look.bottom, look.skin, look.beard] : OUTFITS[i % OUTFITS.length];
    const root = SkeletonUtils.clone(rpm.scene);
    root.traverse((o) => {
      if (o.isBone && o.name === 'Head' && headBone) {
        const cover = look && look.turban
          ? new THREE.Mesh(turbanGeo, new THREE.MeshStandardMaterial({ color: look.turban, roughness: 0.8, vertexColors: true }))
          : new THREE.Mesh(hairStyles[i % 3], hairMats[i % hairMats.length]);
        cover.castShadow = true;
        o.add(cover);
        if (look && look.fullBeard && beardGeo) o.add(new THREE.Mesh(beardGeo, beardMat));
      }
    });
    root.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.material.name;
      if (n === 'Wolf3D_Headwear' || n === 'Wolf3D_Teeth') { o.visible = false; return; }
      if (n === 'Wolf3D_Beard' && (!beard || (look && look.fullBeard))) { o.visible = false; return; }
      const m = o.material.clone();
      if (n === 'Wolf3D_Outfit_Top') { m.map = topMap; m.color.setHex(top); m.roughness = 0.85; }
      else if (n === 'Wolf3D_Outfit_Bottom') { m.map = botMap; m.color.setHex(bottom); m.roughness = 0.9; }
      else if (n === 'Wolf3D_Skin' || n === 'Wolf3D_Body') { m.color.setHex(skin); }
      else if (n === 'Wolf3D_Outfit_Footwear') { m.color.setHex(look && look.shoes !== undefined ? look.shoes : (i % 3 === 0 ? 0xffffff : 0x666666)); }
      o.material = m;
    });
    prep(root);
    const s = height / rpmHeight;
    root.scale.setScalar(s);
    return person(root, manClips);
  }

  // every woman's own walk, run and stand, fitted to her body (as for Michelle above)
  let wi = 0;
  const women = WOMEN.map((w) => {
    if (w.michelle) return { ...w, scene: mich.scene, clips: girlClips, height: michHeight };
    const g = womenGltf[wi++], scene = g.scene;
    scene.updateMatrixWorld(true);
    const clips = retarget(SkeletonUtils.clone(soldier.scene), scene, soldier.animations, ['Idle', 'Walk', 'Run']);
    clips.Seat = clips.Idle;
    clips.Idle = standIdle(scene);
    clips.Dance = retarget(SkeletonUtils.clone(mich.scene), scene, mich.animations, ['SambaDance']).SambaDance || girlClips.Dance;
    // her height: from the floor to the top of her head bone (hair piled up does not count)
    const height = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3()).y;
    return { ...w, scene, clips, height };
  });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.6 });

  // woman i
  function woman(i = 0, height = 1.64, crowd = false) {
    const list = crowd ? women.filter((w) => w.crowd) : women;
    const w = list[((i % list.length) + list.length) % list.length];
    const root = SkeletonUtils.clone(w.scene);
    const clothes = [];
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      const n = o.material.name;
      if (w.michelle) { clothes.push(o.material); return; }
      if (w.skinMats.includes(n) && w.skin) o.material.color.setHex(w.skin);
      else if (w.hairMats.includes(n) && w.hair) o.material.color.setHex(w.hair);
      if (w.clothes.includes(n)) clothes.push(o.material);
    });
    // MakeHuman's woman comes barefoot
    if (w.shoes) {
      root.updateMatrixWorld(true);
      const B = bonesOf(root);
      for (const side of ['Left', 'Right']) {
        const foot = B[side + 'Foot'], toe = B[side + 'ToeBase'];
        if (!foot || !toe) continue;
        const a = foot.getWorldPosition(new THREE.Vector3()), t = toe.getWorldPosition(new THREE.Vector3());
        const dir = new THREE.Vector3(t.x - a.x, 0, t.z - a.z).normalize();
        const heel = a.clone().addScaledVector(dir, -0.06), tip = t.clone().addScaledVector(dir, 0.1);
        const len = Math.hypot(tip.x - heel.x, tip.z - heel.z);
        const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.095, len, 3, 0.04), shoeMat);
        shoe.position.set((heel.x + tip.x) / 2, 0.042, (heel.z + tip.z) / 2);
        shoe.rotation.y = Math.atan2(dir.x, dir.z);
        shoe.castShadow = true;
        root.add(shoe);
        shoe.updateMatrixWorld(true);
        foot.attach(shoe);
      }
    }
    prep(root);
    root.scale.multiplyScalar(height / w.height);
    const p = person(root, w.clips);
    p.clothes = clothes;
    return p;
  }

  return { man, woman, women: women.length };
}

// notes the bones a pose is about to turn, so the next update can put them back
function remember(p, bones) {
  if (!p.saved) p.saved = new Map();
  for (const b of bones) if (b && !p.saved.has(b)) p.saved.set(b, b.quaternion.clone());
}

// wraps a model with a mixer, cross-fading between Idle / Walk / Run / Dance
function person(model, clips) {
  const holder = new THREE.Group();
  holder.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const actions = {};
  for (const k in clips) if (clips[k]) actions[k] = mixer.clipAction(clips[k]);
  let current = null;
  const bones = bonesOf(model);
  const p = {
    object: holder, model, mixer, actions, bones,
    state: null,
    play(name, fade = 0.25, timeScale = 1) {
      const a = actions[name];
      if (!a) return;
      a.timeScale = timeScale;
      if (current === a) return;
      a.reset().setEffectiveWeight(1).fadeIn(fade).play();
      if (current) current.fadeOut(fade);
      current = a;
      p.state = name;
    },
    // blend walk and run by speed (m/s) so feet roughly match the ground
    locomote(speed) {
      if (speed < 0.15) p.play('Idle', 0.3);
      else if (speed < 4.3) p.play('Walk', 0.25, Math.min(2.3, speed / 1.45));
      else p.play('Run', 0.25, Math.min(2.1, speed / 5.2));
    },
    update(dt) {
      // the mixer only writes a bone when its clip value changes
      if (p.saved) { for (const [b, q] of p.saved) b.quaternion.copy(q); p.saved = null; }
      mixer.update(dt);
    },
  };
  p.play('Idle', 0);
  return p;
}

// --- seated poses ---
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const _rootInv = new THREE.Quaternion();

// bends a person into a seat after the mixer has run
export function applySeat(p, kind, P = SEAT[kind]) {
  const B = p.bones;
  const root = p.model;
  root.updateMatrixWorld(true);
  _rootInv.copy(root.getWorldQuaternion(_q)).invert();
  const rel = (b) => _rootInv.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
  const set = (b, relQ) => {
    const parentRel = rel(b.parent);
    b.quaternion.copy(parentRel.invert().multiply(relQ));
    b.updateMatrixWorld(true);
  };
  const rot = (a) => new THREE.Quaternion().setFromEuler(_e.set(a[0], a[1], a[2], 'YXZ'));
  const list = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm'];
  remember(p, list.map((n) => B[n]));
  const idle = {};
  for (const n of list) if (B[n]) idle[n] = rel(B[n]);
  // the angles are in the character's frame
  const mir = (a, s) => [a[0], a[1] * s, a[2] * s];
  set(B.Hips, rot(P.hips).multiply(stripPitch(idle.Hips)));
  for (const side of ['Left', 'Right']) {
    const s = side === 'Left' ? 1 : -1;
    set(B[side + 'UpLeg'], rot(mir(P.thigh, s)).multiply(idle[side + 'UpLeg']));
    set(B[side + 'Leg'], rot(mir(P.shin, s)).multiply(idle[side + 'Leg']));
    set(B[side + 'Foot'], rot(mir(P.foot, s)).multiply(idle[side + 'Foot']));
    set(B[side + 'Arm'], rot(mir(P.arm, s)).multiply(idle[side + 'Arm']));
    set(B[side + 'ForeArm'], rot(mir(P.fore, s)).multiply(idle[side + 'ForeArm']));
  }
}

// A jump over whatever the mixer posed
export function applyJump(p, k) {
  const B = p.bones;
  if (k < 0.01 || !B.LeftUpLeg || !B.RightUpLeg || !B.LeftLeg || !B.RightLeg) return;
  const root = p.model;
  root.updateMatrixWorld(true);
  _rootInv.copy(root.getWorldQuaternion(_q)).invert();
  const rel = (b) => _rootInv.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
  const set = (b, relQ) => { const parentRel = rel(b.parent); b.quaternion.copy(parentRel.invert().multiply(relQ)); b.updateMatrixWorld(true); };
  const rot = (a) => new THREE.Quaternion().setFromEuler(_e.set(a[0], a[1], a[2], 'YXZ'));
  const mir = (a, s) => [a[0], a[1] * s, a[2] * s];
  const names = ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'LeftArm', 'RightArm'];
  remember(p, names.map((n) => B[n]));
  const cur = {};
  for (const n of names) if (B[n]) cur[n] = rel(B[n]);
  for (const side of ['Left', 'Right']) {
    const s = side === 'Left' ? 1 : -1;
    set(B[side + 'UpLeg'], rot(mir([-0.85 * k, 0, 0.06 * k], s)).multiply(cur[side + 'UpLeg']));
    set(B[side + 'Leg'], rot(mir([0.65 * k, 0, 0], s)).multiply(cur[side + 'Leg']));
    if (B[side + 'Foot']) set(B[side + 'Foot'], rot(mir([0.45 * k, 0, 0], s)).multiply(cur[side + 'Foot']));
    if (B[side + 'Arm']) set(B[side + 'Arm'], rot(mir([-0.35 * k, 0, 0.45 * k], s)).multiply(cur[side + 'Arm']));
  }
}

// dhol drummer's arms over whatever the mixer posed
export function applyDhol(p, t, phase = 0) {
  const b = Math.max(0, Math.sin(t * 11 + phase)), c = Math.max(0, Math.sin(t * 11 + phase + Math.PI));
  applyArms(p, [-0.75, 0, 0.35], [-1.0 - 0.45 * b, -0.6, 0], [-0.75, 0, 0.35], [-1.0 - 0.45 * c, -0.6, 0]);
}

export function applyArms(p, armL, foreL, armR, foreR) {
  const B = p.bones;
  if (!B.LeftArm || !B.RightArm) return;
  remember(p, [B.LeftArm, B.LeftForeArm, B.RightArm, B.RightForeArm]);
  const root = p.model;
  root.updateMatrixWorld(true);
  _rootInv.copy(root.getWorldQuaternion(_q)).invert();
  const rel = (b) => _rootInv.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
  const set = (b, relQ) => { const parentRel = rel(b.parent); b.quaternion.copy(parentRel.invert().multiply(relQ)); b.updateMatrixWorld(true); };
  const rot = (a) => new THREE.Quaternion().setFromEuler(_e.set(a[0], a[1], a[2], 'YXZ'));
  const mir = (a, s) => [a[0], a[1] * s, a[2] * s];
  const idle = {};
  for (const n of ['LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm']) idle[n] = rel(B[n]);
  set(B.LeftArm, rot(armL).multiply(idle.LeftArm));
  set(B.LeftForeArm, rot(foreL).multiply(idle.LeftForeArm));
  set(B.RightArm, rot(mir(armR, -1)).multiply(idle.RightArm));
  set(B.RightForeArm, rot(mir(foreR, -1)).multiply(idle.RightForeArm));
}

// A dhol drum on its strap, hung in front of a player (local to the person's holder)
export function makeDhol() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.5, 20, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a1c14, roughness: 0.5, side: THREE.DoubleSide }));
  const headMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.215, 20).rotateY(s * Math.PI / 2), headMat);
    h.position.x = s * 0.25; g.add(h);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.018, 6, 20).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.6, roughness: 0.4 }));
    rim.position.x = s * 0.25; g.add(rim);
  }
  for (let k = 0; k < 8; k++) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2d16b }));
    const a = (k / 8) * Math.PI * 2; r.position.set(0, Math.cos(a) * 0.213, Math.sin(a) * 0.213); g.add(r);
  }
  g.add(shell);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// --- the band on the main stage ---
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m = new THREE.Matrix4();

// turns one bone by a small extra rotation (pitch, yaw, roll) in the character's frame
function turnBone(p, name, a) {
  const b = p.bones[name];
  if (!b) return;
  const root = p.model;
  _rootInv.copy(root.getWorldQuaternion(_q)).invert();
  const rel = (x) => _rootInv.clone().multiply(x.getWorldQuaternion(new THREE.Quaternion()));
  const relQ = new THREE.Quaternion().setFromEuler(_e.set(a[0], a[1], a[2], 'YXZ')).multiply(rel(b));
  b.quaternion.copy(rel(b.parent).invert().multiply(relQ));
  b.updateMatrixWorld(true);
}

const _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
// turns a bone so the line to its child points along dir (given in the person's own frame)
function aimBone(p, name, childName, dir) {
  const bone = p.bones[name], child = p.bones[childName];
  if (!bone || !child) return;
  const from = child.getWorldPosition(_a).sub(bone.getWorldPosition(_b)).normalize();
  const to = dir.clone().normalize().transformDirection(p.object.matrixWorld);
  const world = _qa.setFromUnitVectors(from, to).multiply(bone.getWorldQuaternion(_qb));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
  bone.updateMatrixWorld(true);
}

// A hand's position in the person's own frame (the holder), a little way into the palm
function handPoint(p, side, out) {
  const B = p.bones, hand = B[side + 'Hand'], fore = B[side + 'ForeArm'];
  hand.getWorldPosition(out);
  fore.getWorldPosition(_v3);
  out.addScaledVector(_v3.sub(out).normalize(), -0.06);  // past the wrist, into the palm
  return p.object.worldToLocal(out);
}

// A guitar player (Navjot Ahuja sings as he plays)
export function applyGuitar(p, t, guitar, sing = false, phase = 0) {
  if (!p.bones.LeftArm || !p.bones.LeftHand) return;
  p.model.updateMatrixWorld(true);
  const strum = Math.sin(t * 9.4 + phase) * 0.22;
  // directions in the person's own frame (x to their left, y up, z forward)
  aimBone(p, 'LeftArm', 'LeftForeArm', _d.set(0.24, -0.84, 0.5));
  aimBone(p, 'LeftForeArm', 'LeftHand', _d.set(0.8, 0.45, 0.4));
  aimBone(p, 'RightArm', 'RightForeArm', _d.set(-0.33, -0.92, 0.28));
  aimBone(p, 'RightForeArm', 'RightHand', _d.set(0.75, -0.3 + strum, 0.6));
  const beat = Math.sin(t * 3.14 + phase);
  if (sing) {
    turnBone(p, 'Neck', [-0.05 + 0.05 * beat, 0.08 * Math.sin(t * 0.7), 0.05 * Math.sin(t * 1.1)]);
    turnBone(p, 'Head', [-0.06 + 0.04 * Math.sin(t * 6.28 + 0.4), 0, 0]);
  } else {
    turnBone(p, 'Spine1', [0.03 * beat, 0, 0.03 * Math.sin(t * 1.57 + phase)]);
    turnBone(p, 'Head', [0.12 + 0.08 * Math.max(0, beat), 0, 0]);
  }
  if (!guitar) return;
  const r = handPoint(p, 'Right', _v1), l = handPoint(p, 'Left', _v2);
  const x = l.clone().sub(r).normalize();
  const z = new THREE.Vector3(0, 0, 1);
  z.addScaledVector(x, -z.dot(x)).normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  _m.makeBasis(x, y, z);
  guitar.quaternion.setFromRotationMatrix(_m);
  guitar.position.copy(r).addScaledVector(z, -0.05).addScaledVector(y, 0.01);
}

// the drummer on his stool
export function applyDrums(p, t, sticks) {
  if (!p.bones.LeftArm) return;
  applySeat(p, 'drum');
  const a = Math.sin(t * 13), b = Math.sin(t * 13 + Math.PI * 0.9);
  applyArms(p, [0, 0, 0], [0.32 * a, 0, 0], [0, 0, 0], [0.32 * b, 0, 0]);
  turnBone(p, 'Head', [0.1 + 0.07 * Math.max(0, Math.sin(t * 6.5)), 0, 0]);
  if (!sticks) return;
  for (const [i, side] of [[0, 'Left'], [1, 'Right']]) {
    const B = p.bones, s = sticks[i];
    const h = p.object.worldToLocal(B[side + 'Hand'].getWorldPosition(_v1));
    const e = p.object.worldToLocal(B[side + 'ForeArm'].getWorldPosition(_v2));
    const dir = h.clone().sub(e).normalize();
    dir.y -= 0.55; dir.x += (side === 'Left' ? -0.25 : 0.25); dir.normalize();
    s.position.copy(h).addScaledVector(dir, 0.17);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }
}

// two drumsticks (moved by applyDrums)
export function makeSticks() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xe8cf9a, roughness: 0.6 });
  return [0, 1].map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.42, 6), mat));
}

// A guitar, laid along +x (the neck) with its face to +z
export function makeGuitar(kind = 'acoustic') {
  const g = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 });
  const strings = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 0.8, roughness: 0.3 });
  const disc = (r, d) => new THREE.CylinderGeometry(r, r, d, 32).rotateX(Math.PI / 2);
  if (kind === 'acoustic') {
    const side = new THREE.MeshStandardMaterial({ color: 0x3e1f0e, roughness: 0.4 });
    const top = new THREE.MeshStandardMaterial({ color: 0x9c6332, roughness: 0.35 });  // a dark-wood guitar, as he plays
    for (const [x, r] of [[-0.19, 0.2], [0.04, 0.15]]) add(disc(r, 0.1), [side, top, side], x, 0, -0.05);
    add(new THREE.CircleGeometry(0.046, 24), dark, 0, 0, 0.001);
    add(new THREE.TorusGeometry(0.052, 0.006, 6, 24), side, 0, 0, 0.002);
    add(new THREE.BoxGeometry(0.03, 0.12, 0.012), dark, -0.24, 0, 0.004);
    add(new THREE.BoxGeometry(0.47, 0.052, 0.03), side, 0.39, 0, -0.012);
    add(new THREE.BoxGeometry(0.47, 0.048, 0.006), dark, 0.39, 0, 0.005);
    add(new THREE.BoxGeometry(0.18, 0.075, 0.02), side, 0.71, 0, -0.016);
    add(new THREE.BoxGeometry(0.86, 0.034, 0.003), strings, 0.22, 0, 0.01);
  } else {
    const red = new THREE.MeshStandardMaterial({ color: 0xa8101c, roughness: 0.25, metalness: 0.2 });
    const guard = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.4 });
    const maple = new THREE.MeshStandardMaterial({ color: 0xe0b878, roughness: 0.45 });
    add(disc(0.17, 0.045), red, -0.11, 0, -0.022);
    add(new THREE.BoxGeometry(0.2, 0.25, 0.045), red, 0.03, 0, -0.022);
    for (const s of [-1, 1]) add(disc(0.065, 0.045), red, 0.13, s * 0.085, -0.022);
    add(new THREE.CircleGeometry(0.12, 20), guard, -0.04, -0.04, 0.001);
    for (const x of [-0.04, 0.03]) add(new THREE.BoxGeometry(0.02, 0.07, 0.008), dark, x, 0.02, 0.005);
    add(new THREE.BoxGeometry(0.5, 0.05, 0.026), maple, 0.43, 0, -0.01);
    add(new THREE.BoxGeometry(0.16, 0.07, 0.016), maple, 0.75, 0.01, -0.012);
    add(new THREE.BoxGeometry(0.85, 0.034, 0.003), strings, 0.3, 0, 0.006);
  }
  return g;
}

// seat poses: [pitch (x), yaw (y), roll (z)] rotations applied in the character's frame to the
export const SEAT = {
  cart: { hips: [-0.04, 0, 0], thigh: [-1.45, 0, 0.1], shin: [-0.1, 0, 0], foot: [-0.1, 0, 0], arm: [-0.55, 0, 0.12], fore: [-1.25, -0.35, 0] },
  camel: { hips: [0.04, 0, 0], thigh: [-0.8, 0, 0.45], shin: [0.3, 0, 0.12], foot: [0.35, 0, 0.05], arm: [-0.45, 0, 0.1], fore: [-1.15, -0.3, 0] },
  drum: { hips: [0.1, 0, 0], thigh: [-1.4, 0, 0.3], shin: [-0.05, 0, 0.08], foot: [-0.15, 0, 0], arm: [-0.5, 0, 0.3], fore: [-1.15, -0.45, 0] },
  // low down with the legs stretched out to the pedals
  kart: { hips: [0.12, 0, 0], thigh: [-1.45, 0, 0.1], shin: [0.2, 0, 0], foot: [-0.25, 0, 0], arm: [-0.85, 0, 0.18], fore: [-0.75, -0.3, 0] },
  f1: { hips: [0.55, 0, 0], thigh: [-1.75, 0, 0.06], shin: [0.12, 0, 0], foot: [-0.3, 0, 0], arm: [-0.95, 0, 0.14], fore: [-0.85, -0.3, 0] },
};

function stripPitch(q) {
  const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
  e.x = 0;
  return new THREE.Quaternion().setFromEuler(e);
}

// --- emotes (multiplayer) ---
// the arms for an emote over whatever the mixer posed
export function applyEmote(p, kind, t, k = 1) {
  if (k <= 0.01) return;
  const mix = (a, b) => a.map((v, i) => v * k + (b ? b[i] : 0) * (1 - k));
  if (kind === 'wave') {
    const s = Math.sin(t * 9);
    applyArms(p, mix([0, 0, 0.12]), mix([-0.1, 0, 0.12]), mix([-0.35, 0, 2.35]), mix([-0.15, 0, 2.75 + 0.45 * s]));
  } else if (kind === 'clap') {
    const s = 0.5 + 0.5 * Math.sin(t * 13);
    applyArms(p, mix([-1.05, 0, 0.32]), mix([-1.45, -0.55 - 0.45 * s, 0]), mix([-1.05, 0, 0.32]), mix([-1.45, -0.55 - 0.45 * s, 0]));
  } else if (kind === 'cheer') {
    const s = 0.5 + 0.5 * Math.sin(t * 8);
    const a = 2.35 + 0.3 * s, f = 0.3 + 0.3 * s;
    applyArms(p, mix([-0.45, 0, a]), mix([-2.7, 0, f]), mix([-0.45, 0, a]), mix([-2.7, 0, f]));
  }
}
