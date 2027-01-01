/** What's between the set and the eye: a cheap lens, some grain, glow around lights, and a bad signal for the security cameras. */
import * as THREE from 'three';

const quad = 'varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FINAL = `
varying vec2 at;
uniform sampler2D scene, bloom;
uniform float time, warp, mono, feed, noise, bleach, fear, aspect, dim;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec2 c = at - .5;
  // The sides bend away, as if the picture were on the inside of a barrel.
  float bend = 1. - warp * .55 + warp * 2.2 * c.x * c.x;
  vec2 p = vec2(c.x * (1. - warp * .12), c.y * bend) + .5;
  float tear = step(.985, hash(vec2(floor(at.y * 46.), floor(time * 9.)))) * feed + noise * .6 * (hash(vec2(floor(at.y * 90.), floor(time * 40.))) - .5);
  p.x += tear * .03;
  float r2 = dot(c, c);
  vec2 split = c * (.0035 + .012 * fear + .004 * feed) * r2 * 4.;
  vec3 col = vec3(texture2D(scene, p + split).r, texture2D(scene, p).g, texture2D(scene, p - split).b);
  col += texture2D(bloom, p).rgb * .75;
  col *= 1. + bleach * 1.6;
  col += bleach * bleach * .05;
  col = film(col * 1.18);
  float gray = dot(col, vec3(.3, .59, .11));
  col = mix(col, vec3(gray) * vec3(1.02, 1., .94), mono);
  col = mix(col, vec3(gray) * vec3(.62, .95, .78) + col * .28, feed * (1. - mono) * .75);
  col = pow(col, vec3(1. / 2.2));
  float g = hash(at * vec2(913., 571.) + fract(time * 7.));
  col += (g - .5) * (.055 + .07 * feed + .04 * mono);
  col *= 1. - feed * .16 * step(.5, fract(at.y * 150.));
  col *= 1. - feed * .1 * smoothstep(.0, .04, .04 - abs(fract(at.y + time * .11) - .5));
  col = mix(col, vec3(hash(floor(at * vec2(300. * aspect, 300.)) + fract(time * 13.))) * .75, clamp(noise, 0., 1.));
  col *= 1. - smoothstep(.16, .62, r2) * (.8 + .4 * fear) * (1. - min(1., bleach * .4));
  gl_FragColor = vec4(col * dim, 1.);
}`;
const BRIGHT = 'varying vec2 at; uniform sampler2D from; void main(){ vec3 c = texture2D(from, at).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c, vec3(6.)) * smoothstep(.9, 2., l), 1.); }';
const BLUR = `varying vec2 at; uniform sampler2D from; uniform vec2 step1;
void main(){ vec3 c = texture2D(from, at).rgb * .2; for (int i = 1; i < 5; i++) { float w = .2 * exp(-float(i * i) / 7.) ; c += (texture2D(from, at + step1 * float(i) * 1.6).rgb + texture2D(from, at - step1 * float(i) * 1.6).rgb) * w; } gl_FragColor = vec4(c * .78, 1.); }`;

export interface Look { time: number; warp: number; mono: number; feed: number; noise: number; bleach: number; fear: number; dim: number }

export class Lens {
  private readonly scene = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  private readonly small = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly stage = new THREE.Scene();
  private readonly final = shader(FINAL, { scene: null, bloom: null, time: 0, warp: 0, mono: 0, feed: 0, noise: 0, bleach: 0, fear: 0, aspect: 1.6, dim: 1 });
  private readonly bright = shader(BRIGHT, { from: null });
  private readonly blur = shader(BLUR, { from: null, step1: new THREE.Vector2() });

  constructor() {
    this.mesh.frustumCulled = false;
    this.stage.add(this.mesh);
  }

  resize(w: number, h: number): void {
    this.scene.setSize(w, h);
    for (const s of this.small) s.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    this.final.uniforms.aspect.value = w / h;
  }

  render(gl: THREE.WebGLRenderer, set: THREE.Scene, eye: THREE.Camera, look: Look): void {
    gl.setRenderTarget(this.scene);
    gl.render(set, eye);
    const pass = (m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
      this.mesh.material = m;
      gl.setRenderTarget(to);
      gl.render(this.stage, this.camera);
    };
    const [a, b] = this.small;
    this.bright.uniforms.from.value = this.scene.texture;
    pass(this.bright, a);
    for (const spread of [1, 2.6]) {
      this.blur.uniforms.from.value = a.texture;
      this.blur.uniforms.step1.value.set(spread / a.width, 0);
      pass(this.blur, b);
      this.blur.uniforms.from.value = b.texture;
      this.blur.uniforms.step1.value.set(0, spread / a.height);
      pass(this.blur, a);
    }
    const u = this.final.uniforms;
    u.scene.value = this.scene.texture;
    u.bloom.value = a.texture;
    for (const [k, v] of Object.entries(look)) u[k].value = v;
    pass(this.final, null);
  }
}
const shader = (fragmentShader: string, values: Record<string, unknown>) => new THREE.ShaderMaterial({
  vertexShader: quad, fragmentShader, uniforms: Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false,
});
