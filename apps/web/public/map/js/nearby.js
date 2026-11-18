// draw only the part of the campus around the player
import * as THREE from 'three';

// how far from the player buildings, signs and trees are drawn, and (PEOPLE) the walking students
export const VIEW = { ultra: 520, high: 380, medium: 240, low: 160 };
export const PEOPLE = { ultra: 90, high: 62, medium: 45, low: 35 };

export class Nearby {
  constructor(view) {
    this.view = view;
    this.items = [];
    this.timer = 0;
    this.last = null;
    this.shown = 0;
  }

  // list the static things under root
  add(root, skip = () => false) {
    root.updateMatrixWorld(true);
    const sphere = new THREE.Sphere();
    const walk = (o) => {
      if (skip(o)) return;
      if ((o.isMesh || o.isInstancedMesh || o.isPoints) && !o.userData.noExport && !o.userData.noCull) {
        if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sphere.copy(o.boundingSphere); }
        else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sphere.copy(o.geometry.boundingSphere); }
        sphere.applyMatrix4(o.matrixWorld);
        // things that span the whole campus (the lawns, the long roads and walls) always stay on
        if (sphere.radius < 220) this.items.push({ o, x: sphere.center.x, z: sphere.center.z, r: sphere.radius });
      }
      for (const ch of o.children) walk(ch);
    };
    walk(root);
  }

  // pos: the player (or the camel / e-cart being ridden)
  update(dt, pos, force = false) {
    this.timer -= dt;
    const moved = !this.last || Math.hypot(pos.x - this.last.x, pos.z - this.last.z) > 3;
    if (!force && (this.timer > 0 || !moved)) return;
    this.timer = 0.25;
    this.last = { x: pos.x, z: pos.z };
    let n = 0;
    for (const it of this.items) {
      const dx = it.x - pos.x, dz = it.z - pos.z, reach = this.view + it.r;
      const on = dx * dx + dz * dz < reach * reach;
      it.o.visible = on;
      if (on) n++;
    }
    this.shown = n;
  }
}
