import * as THREE from 'three'

/* ══ TopographicBgPass — الخلفية التضاريسية الحية ═══════════════════════════
   خريطة ارتفاعات بتتنفس ببطء (FBM من ضوضاء Simplex بـ 3 طبقات + التواء نطاق
   خفيف)، بتتقسم لطبقات (smoothstep)، وبينها خطوط كنتور رفيعة 1px.
   - الخطوط بتتحسب بمقارنة رقم الطبقة في البكسل مع 4 جيران؛ لو اختلف = خط.
     (الارتفاع بيترسم مرة واحدة في هدف منفصل، فالـ FBM مبيتحسبش 5 مرات.)
   - الماوس بيرفع «تلّ» صغير تحته فالخطوط بتنحني حواليه، وسرعة السائل بتزق
     الخطوط معاها، وأثره (tFluidMask) بيلوّن الأرضية بلون الثيم.
   - uDark: ‎1 للأقسام الداكنة و0 للفاتحة (data-section-theme)، بيتحرك بنعومة.

   ضوضاء Simplex ثنائية الأبعاد مكتوبة هنا من خوارزمية Ken Perlin/Stefan
   Gustavson المنشورة (شبكة مثلثات مائلة + تدرّجات على دايرة). */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const NOISE = /* glsl */ `
  vec3 qzPermute(vec3 x) { return mod(((x * 34.0) + 10.0) * x, 289.0); }
  float qzSimplex(vec2 v) {
    const float F2 = 0.36602540378; // (√3−1)/2
    const float G2 = 0.21132486540; // (3−√3)/6
    vec2 i = floor(v + dot(v, vec2(F2)));
    vec2 x0 = v - i + dot(i, vec2(G2));
    vec2 o = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 x1 = x0 - o + G2;
    vec2 x2 = x0 - 1.0 + 2.0 * G2;
    i = mod(i, 289.0);
    vec3 h = qzPermute(qzPermute(i.y + vec3(0.0, o.y, 1.0)) + i.x + vec3(0.0, o.x, 1.0));
    vec3 ang = h * (6.28318530718 / 289.0) * 7.0;
    vec3 gx = cos(ang), gy = sin(ang);
    vec3 w = max(0.5 - vec3(dot(x0, x0), dot(x1, x1), dot(x2, x2)), 0.0);
    w = w * w; w = w * w;
    vec3 d = vec3(gx.x * x0.x + gy.x * x0.y, gx.y * x1.x + gy.y * x1.y, gx.z * x2.x + gy.z * x2.y);
    return 70.0 * dot(w, d);
  }
  float qzFbm(vec2 p) {
    float s = 0.0, a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int k = 0; k < 3; k++) { s += a * qzSimplex(p); p = r * p * 2.03 + 11.7; a *= 0.5; }
    return s;
  }
`

const HEIGHT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAspect;
  uniform float uScale;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMouseAmt;
  uniform sampler2D uVelocity;
  ${NOISE}
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * uScale;
    p.y -= uScroll; // الأرضية بتمشي مع السكرول ببطء (عمق)
    // السائل بيزق الخطوط
    vec2 vel = texture2D(uVelocity, vUv).xy;
    p -= clamp(vel * 0.0011, -0.25, 0.25);
    float t = uTime * 0.08;
    vec2 q = vec2(qzFbm(p + vec2(t, -t * 0.6)), qzFbm(p + vec2(5.2, 1.3) - t * 0.7));
    float h = qzFbm(p + 0.55 * q + vec2(-t * 0.4, t * 0.3));
    // تلّ تحت الماوس: الخطوط بتلف حواليه
    vec2 dm = (vUv - uMouse) * vec2(uAspect, 1.0);
    h += uMouseAmt * 0.16 * exp(-dot(dm, dm) * 16.0);
    gl_FragColor = vec4(h * 0.5 + 0.5, 0.0, 0.0, 1.0);
  }
`

const COMPOSITE = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uHeight;
  uniform sampler2D uMask;
  uniform vec2 uTexel;
  uniform float uLayers;
  uniform float uThickness;
  uniform float uDark;
  uniform float uLineAlpha;
  uniform vec3 uInk;
  uniform vec3 uDeep;
  uniform vec3 uMoss;
  uniform vec3 uAccent;
  uniform vec3 uLight;
  uniform vec3 uCursorBg;
  uniform vec3 uOutline;
  float band(vec2 uv) { return floor(texture2D(uHeight, uv).r * uLayers); }
  void main() {
    float h = texture2D(uHeight, vUv).r;
    float b = floor(h * uLayers);
    vec2 o = uTexel * uThickness;
    float edge = 0.0;
    edge = max(edge, step(0.5, abs(band(vUv + vec2(o.x, 0.0)) - b)));
    edge = max(edge, step(0.5, abs(band(vUv - vec2(o.x, 0.0)) - b)));
    edge = max(edge, step(0.5, abs(band(vUv + vec2(0.0, o.y)) - b)));
    edge = max(edge, step(0.5, abs(band(vUv - vec2(0.0, o.y)) - b)));
    // كل خامس خط أوضح (زي خرايط الكنتور الحقيقية)
    float major = 1.0 - step(0.5, mod(b, 5.0));

    // الطبقات: درجات خفيفة متدرجة بين كل خطين
    float layer = smoothstep(0.0, 1.0, b / uLayers);
    vec3 darkBg = mix(uInk, uDeep, layer * 0.85);
    vec3 lightBg = mix(uLight, uCursorBg, layer * 0.35);
    vec3 bg = mix(lightBg, darkBg, uDark);

    // أثر الماوس: الأرضية بتتلون بلون الثيم
    float m = smoothstep(0.02, 0.9, texture2D(uMask, vUv).r);
    vec3 tint = mix(mix(uCursorBg, uAccent, 0.45), mix(uMoss, uAccent, 0.3), uDark);
    bg = mix(bg, tint, m * 0.3);

    vec3 lineCol = mix(mix(uMoss, uOutline, 0.25), uOutline, uDark);
    lineCol = mix(lineCol, mix(uMoss, uAccent, uDark), m * 0.8);
    float a = edge * uLineAlpha * (0.55 + 0.45 * major) * (1.0 + m * 1.4);

    // إطار داكن خفيف عند الحواف
    vec2 vv = vUv - 0.5;
    float vig = smoothstep(0.85, 0.2, length(vv * vec2(1.0, 1.25)));
    bg *= mix(1.0, mix(0.97, 0.78, uDark), 1.0 - vig);

    gl_FragColor = vec4(mix(bg, lineCol, clamp(a, 0.0, 1.0)), 1.0);
    #include <colorspace_fragment>
  }
`

export default class TopographicBgPass {
  constructor(stage, opts = {}) {
    this.stage = stage
    this.order = 0
    this.o = { layers: 15, scale: 2.1, thickness: 1.0, lineAlpha: 0.55, ...opts }
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
    this.quad.frustumCulled = false
    this.scene.add(this.quad)
    this.target = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.UnsignedByteType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
    })
    const c = stage.colors
    this.mouse = new THREE.Vector2(0.5, 0.5)
    this.mouseAmt = 0
    this.heightMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: HEIGHT,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: stage.uniforms.uTime,
        uAspect: { value: 1 },
        uScale: { value: this.o.scale },
        uScroll: { value: 0 },
        uMouse: { value: this.mouse },
        uMouseAmt: { value: 0 },
        uVelocity: { value: null },
      },
    })
    this.compMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: COMPOSITE,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uHeight: { value: this.target.texture },
        uMask: { value: null },
        uTexel: { value: new THREE.Vector2() },
        uLayers: { value: this.o.layers },
        uThickness: { value: this.o.thickness },
        uLineAlpha: { value: this.o.lineAlpha },
        uDark: stage.uniforms.uDark,
        uInk: { value: c.ink },
        uDeep: { value: c.deep },
        uMoss: { value: c.moss },
        uAccent: { value: c.accent },
        uLight: { value: c.x7 },
        uCursorBg: { value: c.cursorBg },
        uOutline: { value: c.outline },
      },
    })
  }

  resize(w, h) {
    // الارتفاع بدقة البكسل الحقيقي (مسقوفة 1.5×) عشان الخط يطلع 1px نضيف
    const k = Math.min(window.devicePixelRatio || 1, 1.5)
    const tw = Math.max(2, Math.round(w * k))
    const th = Math.max(2, Math.round(h * k))
    this.target.setSize(tw, th)
    this.compMat.uniforms.uTexel.value.set(1 / tw, 1 / th)
    this.heightMat.uniforms.uAspect.value = w / Math.max(1, h)
  }

  render(stage, dt) {
    const { renderer, fluid, pointer } = stage
    // الماوس بيلحق بمرونة (مش بيقفز)
    const e = 1 - Math.pow(0.0009, dt)
    this.mouse.x += (pointer.x - this.mouse.x) * e
    this.mouse.y += (pointer.y - this.mouse.y) * e
    this.mouseAmt += ((pointer.inside ? 1 : 0) - this.mouseAmt) * Math.min(1, dt * 3)
    const hu = this.heightMat.uniforms
    hu.uMouseAmt.value = this.mouseAmt
    hu.uScroll.value = stage.scrollY * 0.00055
    hu.uVelocity.value = fluid?.velocityTexture ?? stage.blackTexture
    this.compMat.uniforms.uMask.value = fluid?.maskTexture ?? stage.blackTexture

    this.quad.material = this.heightMat
    renderer.setRenderTarget(this.target)
    renderer.render(this.scene, this.camera)
    this.quad.material = this.compMat
    renderer.setRenderTarget(null)
    renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.target.dispose()
    this.heightMat.dispose()
    this.compMat.dispose()
    this.quad.geometry.dispose()
  }
}
