// the picture after the scene is drawn
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

const FinishShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 },
    uGrain: { value: 0.035 }, uVignette: { value: 0.34 }, uFringe: { value: 0.0045 }, uContrast: { value: 0.22 }, uSaturation: { value: 1.06 }, uTone: { value: 1 },
  },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette, uFringe, uContrast, uSaturation, uTone; varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * r2 * uFringe;                              // grows toward the corners, nothing in the middle
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);
      col = mix(col, col * col * (3.0 - 2.0 * col), uContrast);  // a gentle S-curve
      col += (vec3(-0.012, 0.0, 0.018) * (1.0 - l) + vec3(0.014, 0.005, -0.012) * l) * uTone;
      col *= 1.0 - uVignette * smoothstep(0.3, 1.0, sqrt(r2) * 1.42);
      float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 311.7, vec2(12.9898, 78.233))) * 43758.5453);
      col += (n - 0.5) * uGrain * (1.0 - 0.6 * l);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
};

// returns null on Low (the scene is drawn straight to the screen), else { composer, bloom
export function makePost(renderer, scene, camera, { quality, ultra }) {
  if (quality === 'low') return null;
  const high = quality === 'high';
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(Math.max(1, size.x), Math.max(1, size.y), { type: THREE.HalfFloatType, samples: high ? 4 : 0 });
  if (high) {
    target.depthTexture = new THREE.DepthTexture(target.width, target.height);
    target.depthTexture.type = THREE.UnsignedIntType;
  }
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));

  let ao = null;
  if (high) {
    ao = new GTAOPass(scene, camera, 4, 4);
    // use the depth of the picture just drawn (no second drawing of the scene)
    ao.setGBuffer(target.depthTexture);
    const scale = ultra ? 1 : 0.5;  // high works at half size, Ultra at full size
    const setSize = ao.setSize.bind(ao);
    ao.setSize = (w, h) => {
      setSize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)));
      ao.normalRenderTarget.setSize(1, 1);  // its own normal buffer is not used
    };
    const render = ao.render.bind(ao);
    ao.render = (r, writeBuffer, readBuffer, dt, mask) => {
      // the composer's two buffers take turns
      const d = readBuffer.depthTexture;
      ao.gtaoMaterial.uniforms.tDepth.value = d;
      ao.pdMaterial.uniforms.tDepth.value = d;
      render(r, writeBuffer, readBuffer, dt, mask);
    };
    ao.updateGtaoMaterial({ radius: 0.85, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: ultra ? 16 : 10, distanceFallOff: 1, screenSpaceRadius: false });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: ultra ? 8 : 5, radiusExponent: 1.5, rings: 2, samples: ultra ? 16 : 8 });
    ao.blendIntensity = 0.92;
    composer.addPass(ao);
  }

  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), high ? 0.5 : 0.42, 0.35, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  let finish = null;
  if (high) {
    finish = new ShaderPass(FinishShader);
    if (!ultra) finish.uniforms.uGrain.value = 0.028;
    composer.addPass(finish);
  }
  return {
    composer, bloom, ao, finish,
    render(time) {
      if (finish) finish.uniforms.uTime.value = time;
      composer.render();
    },
  };
}
