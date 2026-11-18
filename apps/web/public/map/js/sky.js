// the sky over Damru
import * as THREE from 'three';

// the setting sun, just on the horizon a little north of west
export const SUNSET = new THREE.Vector3(-0.985, 0.012, 0.17).normalize();

export function skyDome(radius, moon) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uMoon: { value: moon.clone() }, uSun: { value: SUNSET.clone() }, uTime: { value: 0 }, uDusk: { value: 1 }, uCloud: { value: 0.25 } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 uMoon, uSun; uniform float uTime, uDusk, uCloud; varying vec3 vDir;
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n2(p); p *= 2.03; a *= 0.5; } return s; }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        // night: deep blue; late evening: violet above, rose and orange along the horizon
        vec3 zen = mix(vec3(0.012, 0.022, 0.065), vec3(0.06, 0.06, 0.19), uDusk);
        vec3 mid = mix(vec3(0.04, 0.07, 0.16), vec3(0.3, 0.16, 0.34), uDusk);
        vec3 hor = mix(vec3(0.12, 0.14, 0.24), vec3(0.95, 0.46, 0.25), uDusk);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.25, h));
        col = mix(col, zen, smoothstep(0.25, 0.85, h));
        float sd = max(dot(d, normalize(uSun)), 0.0);
        col += (vec3(1.0, 0.42, 0.16) * pow(sd, 6.0) * 0.55 + vec3(1.0, 0.72, 0.42) * pow(sd, 60.0) * 0.9) * uDusk;
        col += vec3(1.0, 0.83, 0.55) * smoothstep(0.9992, 0.99945, sd) * 2.4 * uDusk * smoothstep(-0.004, 0.006, h);   // the sun's disc
        col += vec3(0.16, 0.08, 0.035) * exp(-max(h, 0.0) * 16.0) * (1.0 - 0.6 * uDusk);                             // town glow
        if (h < 0.0) col = mix(hor * 0.8 + vec3(0.1, 0.05, 0.02), vec3(0.03, 0.03, 0.045), clamp(-h * 5.0, 0.0, 1.0));
        float m = dot(d, normalize(uMoon));
        float clear = 1.0;
        if (h > 0.0) {
          vec2 cp = d.xz / (h + 0.12) * 1.6 + vec2(uTime * 0.012, uTime * 0.005);
          float n = fbm(cp);
          float cov = smoothstep(0.62 - uCloud * 0.42, 0.95 - uCloud * 0.32, n) * smoothstep(0.0, 0.1, h);
          vec3 cDusk = mix(vec3(0.95, 0.42, 0.3), vec3(0.42, 0.24, 0.4), smoothstep(0.05, 0.5, h)) + vec3(1.0, 0.6, 0.3) * pow(sd, 4.0) * 0.6;
          vec3 cNight = vec3(0.06, 0.07, 0.11) + vec3(0.1, 0.12, 0.18) * pow(max(m, 0.0), 8.0);
          col = mix(col, mix(cNight, cDusk, uDusk) * (1.0 - uCloud * 0.35), cov * 0.85);
          clear = 1.0 - cov;
        }
        vec3 g = d * 220.0, c = floor(g);
        float s = hash(c), r = length(fract(g) - 0.5);
        float star = step(0.993, s) * smoothstep(0.22, 0.0, r) * smoothstep(0.06, 0.3, h) * clear * (1.0 - uDusk);
        col += vec3(0.85, 0.9, 1.0) * star * (0.75 + 0.25 * sin(uTime * 1.7 + s * 90.0)) * (0.5 + fract(s * 37.0) * 1.2);
        col += vec3(1.0, 0.97, 0.88) * smoothstep(0.99952, 0.99972, m) * 1.8 * (0.35 + 0.65 * clear);                // the moon
        col += (vec3(0.18, 0.22, 0.34) * pow(max(m, 0.0), 300.0) + vec3(0.05, 0.065, 0.11) * pow(max(m, 0.0), 12.0)) * (1.0 - 0.5 * uDusk);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat);
  dome.frustumCulled = false;
  return dome;
}

const WEATHER = {
  clear: { name: 'Clear', cloud: 0.25, mist: 0 },
  cloudy: { name: 'Cloudy', cloud: 0.72, mist: 0.1 },
  mist: { name: 'Misty', cloud: 0.35, mist: 0.85 },
};
const PLAN = ['clear', 'clear', 'cloudy', 'mist', 'clear', 'cloudy', 'clear', 'mist'];
const SPELL = 75;  // seconds of each kind of weather
const CYCLE = 600;  // late evening -> night -> late evening, in seconds
const smooth = (x) => x * x * (3 - 2 * x);

// how much late evening there is at time t
export function duskAt(t) {
  const u = (t % CYCLE) / CYCLE;
  if (u < 0.15) return 1;
  if (u < 0.3) return 1 - smooth((u - 0.15) / 0.15);
  if (u < 0.85) return 0;
  return smooth((u - 0.85) / 0.15);
}

export class Weather {
  constructor({ scene, sky, hemi, moon, fog, view }) {
    Object.assign(this, { scene, sky, hemi, moon, fog, view });
    this.now = { ...WEATHER.clear };
    this.dusk = 1;
    this.c = {
      fogNight: new THREE.Color().setRGB(0.1, 0.105, 0.17), fogDusk: new THREE.Color().setRGB(0.4, 0.26, 0.3),
      mistNight: new THREE.Color().setRGB(0.3, 0.31, 0.38), mistDusk: new THREE.Color().setRGB(0.58, 0.44, 0.44),
      hemiNight: new THREE.Color(0x9fb4e6), hemiDusk: new THREE.Color().setRGB(1.0, 0.74, 0.72),
      groundNight: new THREE.Color(0x4a3e30), groundDusk: new THREE.Color(0x6a4632),
      moonNight: new THREE.Color(0xc4d4ff), moonDusk: new THREE.Color().setRGB(1.0, 0.7, 0.48),
    };
    this._a = new THREE.Color(); this._b = new THREE.Color();
  }

  // the weather planned for time t
  planAt(t) { return WEATHER[PLAN[Math.floor(t / SPELL) % PLAN.length]]; }

  update(t, dt, cam) {
    const want = this.planAt(t), k = 1 - Math.exp(-dt / 18);  // drift over ~20 s
    for (const key of ['cloud', 'mist']) this.now[key] += (want[key] - this.now[key]) * k;
    this.now.name = want.name;
    const d = this.dusk = duskAt(t), { cloud, mist } = this.now, c = this.c;
    const u = this.sky.material.uniforms;
    u.uDusk.value = d; u.uCloud.value = cloud; u.uTime.value = t;
    // haze: warmer at dusk, paler and closer in mist
    this._a.copy(c.fogNight).lerp(c.fogDusk, d);
    this._b.copy(c.mistNight).lerp(c.mistDusk, d);
    this.fog.color.copy(this._a).lerp(this._b, mist);
    this.fog.near = this.view * 0.45 * (1 - 0.55 * mist);
    this.fog.far = this.view * 0.98 * (1 - 0.32 * mist);
    // sky light and moonlight
    this.hemi.color.copy(c.hemiNight).lerp(c.hemiDusk, d);
    this.hemi.groundColor.copy(c.groundNight).lerp(c.groundDusk, d);
    this.hemi.intensity = (1.45 + 0.25 * d) * (1 - 0.12 * cloud);
    this.moon.color.copy(c.moonNight).lerp(c.moonDusk, d);
    this.moon.intensity = (0.95 + 0.1 * d) * (1 - 0.4 * cloud);
  }

  // e.g. "Late evening · Clear"
  get label() {
    const part = this.dusk > 0.66 ? 'Late evening' : this.dusk > 0.05 ? 'Dusk turning to night' : 'Night';
    return `${part} · ${this.now.name}`;
  }
}
