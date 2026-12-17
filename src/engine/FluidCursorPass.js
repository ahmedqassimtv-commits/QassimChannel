import * as THREE from 'three'

/* ══ FluidCursorPass — الماوس السايل: محاكاة موائع ثنائية الأبعاد ══════════
   مكتوبة لقاسمز من المعادلات المعروفة (Navier–Stokes غير القابلة للانضغاط،
   طريقة Stable Fluids لـ Jos Stam 1999 / GPU Gems الفصل 38)، على أهداف
   رسم Ping-Pong. كل فريم:
     ١. نقل (Advection) للسرعة بطريقة BFECC (رايح وجاي وتصحيح الخطأ) + تبديد.
     ٢. قوة خارجية: الماوس/اللمس بيزق السائل بسرعته (بقعة جاوسية حوافها
        متشوّهة بضوضاء، شكل حبر طبيعي).
     ٣. لزوجة (Diffusion) بتكرارات Jacobi.
     ٤. التباعد ← ٥. الضغط (Poisson بتكرارات Jacobi) ← ٦. طرح ميل الضغط.
     ٧. «الصبغة»: أثر الماوس، بتتنقل مع السائل وبتبهت (~1.2 ثانية). هي
        tFluidMask: بتكشف صورة الكاب وبتلوّن الخلفية؛ والسرعة بتحرّك خطوطها.
   الماوس لو وقف، «ماوس خامل» بيلف لوحده بهدوء عشان السائل ميموتش. */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const ADVECT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexel;
  uniform float uDt;
  uniform float uDissipation;
  uniform float uDir; // 1 = للأمام، -1 = للخلف (BFECC)
  void main() {
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vec2 coord = vUv - uDir * uDt * vel * uTexel;
    gl_FragColor = uDissipation * texture2D(uSource, coord);
  }
`

/* تصحيح BFECC: φ̂ = φⁿ + ½(φⁿ − φ̄) ثم نقل للأمام، محصورة بين جيرانها عشان متتفجرش */
const BFECC = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform sampler2D uBack;
  uniform vec2 uTexel;
  uniform vec2 uSrcTexel;
  uniform float uDt;
  uniform float uDissipation;
  void main() {
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vec2 coord = vUv - uDt * vel * uTexel;
    vec4 phi = texture2D(uSource, coord);
    vec4 err = 0.5 * (texture2D(uSource, vUv) - texture2D(uBack, vUv));
    vec4 a = texture2D(uSource, coord + vec2(uSrcTexel.x, 0.0));
    vec4 b = texture2D(uSource, coord - vec2(uSrcTexel.x, 0.0));
    vec4 c = texture2D(uSource, coord + vec2(0.0, uSrcTexel.y));
    vec4 d = texture2D(uSource, coord - vec2(0.0, uSrcTexel.y));
    vec4 lo = min(min(a, b), min(c, d));
    vec4 hi = max(max(a, b), max(c, d));
    gl_FragColor = uDissipation * clamp(phi + err, lo, hi);
  }
`

const SPLAT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform vec2 uPoint;
  uniform vec3 uValue;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uTime;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    float ang = atan(p.y, p.x);
    float wob = 1.0 + 0.35 * (vnoise(vec2(ang * 1.6 + 3.0, uTime * 0.9)) - 0.5);
    float g = exp(-dot(p, p) / (uRadius * wob));
    gl_FragColor = texture2D(uTarget, vUv) + vec4(uValue * g, 0.0);
  }
`

const JACOBI = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uX;
  uniform sampler2D uB;
  uniform vec2 uTexel;
  uniform float uAlpha;
  uniform float uRBeta;
  void main() {
    vec4 l = texture2D(uX, vUv - vec2(uTexel.x, 0.0));
    vec4 r = texture2D(uX, vUv + vec2(uTexel.x, 0.0));
    vec4 b = texture2D(uX, vUv - vec2(0.0, uTexel.y));
    vec4 t = texture2D(uX, vUv + vec2(0.0, uTexel.y));
    vec4 c = texture2D(uB, vUv);
    gl_FragColor = (l + r + b + t + uAlpha * c) * uRBeta;
  }
`

const DIVERGENCE = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  void main() {
    vec2 c = texture2D(uVelocity, vUv).xy;
    float l = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
    float r = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
    float b = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
    float t = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
    // الحواف جدار: السائل ميطلعش برا الشاشة
    if (vUv.x - uTexel.x < 0.0) l = -c.x;
    if (vUv.x + uTexel.x > 1.0) r = -c.x;
    if (vUv.y - uTexel.y < 0.0) b = -c.y;
    if (vUv.y + uTexel.y > 1.0) t = -c.y;
    gl_FragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
  }
`

const GRADIENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  void main() {
    float l = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
    float r = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
    float b = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
    float t = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
    vec2 v = texture2D(uVelocity, vUv).xy - 0.5 * vec2(r - l, t - b);
    gl_FragColor = vec4(v, 0.0, 1.0);
  }
`

const SCALE = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uSource;
  uniform float uValue;
  void main() { gl_FragColor = uValue * texture2D(uSource, vUv); }
`

export const FLUID_DEFAULTS = {
  simScale: 0.25, // دقة المحاكاة كنسبة من الشاشة (ربع)
  dyeScale: 0.45,
  maxSim: 320, // أقصى عرض للمحاكاة (الشاشات الكبيرة)
  velocityDissipation: 0.965,
  dyeDissipation: 0.955, // الأثر بيختفي في حوالي 1.2 ثانية
  viscosity: 0.35,
  viscousIterations: 4,
  pressureIterations: 20,
  force: 6.5,
  radius: 0.0018,
  idleAfter: 2.2, // ثواني من غير حركة قبل ما الماوس الخامل يبدأ
}

function makeTarget(w, h, type) {
  return new THREE.WebGLRenderTarget(w, h, {
    type,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  })
}

class PingPong {
  constructor(w, h, type) {
    this.read = makeTarget(w, h, type)
    this.write = makeTarget(w, h, type)
  }
  swap() {
    const t = this.read
    this.read = this.write
    this.write = t
  }
  setSize(w, h) {
    this.read.setSize(w, h)
    this.write.setSize(w, h)
  }
  dispose() {
    this.read.dispose()
    this.write.dispose()
  }
}

export default class FluidCursorPass {
  constructor(renderer, opts = {}) {
    this.renderer = renderer
    this.o = { ...FLUID_DEFAULTS, ...opts }
    // HalfFloat لو كارت الشاشة يقدر يرسم فيه (كل المتصفحات الحديثة تقريبًا)؛ لو لأ UnsignedByte
    const halfOk = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float')
    this.type = halfOk ? THREE.HalfFloatType : THREE.UnsignedByteType
    // UnsignedByte ميشيلش سرعات سالبة: في الحالة النادرة دي بنكتفي بالأثر (الصبغة) وهو بيبهت
    this.lite = !halfOk

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
    this.quad.frustumCulled = false
    this.scene.add(this.quad)

    const mat = (fragmentShader, uniforms) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false })
    const v2 = () => ({ value: new THREE.Vector2() })
    this.m = {
      advect: mat(ADVECT, { uVelocity: { value: null }, uSource: { value: null }, uTexel: v2(), uDt: { value: 0 }, uDissipation: { value: 1 }, uDir: { value: 1 } }),
      bfecc: mat(BFECC, { uVelocity: { value: null }, uSource: { value: null }, uBack: { value: null }, uTexel: v2(), uSrcTexel: v2(), uDt: { value: 0 }, uDissipation: { value: 1 } }),
      splat: mat(SPLAT, { uTarget: { value: null }, uPoint: v2(), uValue: { value: new THREE.Vector3() }, uRadius: { value: 0.001 }, uAspect: { value: 1 }, uTime: { value: 0 } }),
      jacobi: mat(JACOBI, { uX: { value: null }, uB: { value: null }, uTexel: v2(), uAlpha: { value: 1 }, uRBeta: { value: 0.25 } }),
      divergence: mat(DIVERGENCE, { uVelocity: { value: null }, uTexel: v2() }),
      gradient: mat(GRADIENT, { uPressure: { value: null }, uVelocity: { value: null }, uTexel: v2() }),
      scale: mat(SCALE, { uSource: { value: null }, uValue: { value: 0.8 } }),
    }

    this.pointer = { x: 0.5, y: 0.5, moved: false, last: -10, speed: 0 }
    this.idleT = 0
    this.time = 0
    this.enabled = true
  }

  resize(w, h) {
    this.aspect = w / Math.max(1, h)
    const k = Math.min(1, this.o.maxSim / (w * this.o.simScale))
    const sw = Math.max(32, Math.round(w * this.o.simScale * k))
    const sh = Math.max(32, Math.round(h * this.o.simScale * k))
    const dw = Math.max(64, Math.round(w * this.o.dyeScale * k))
    const dh = Math.max(64, Math.round(h * this.o.dyeScale * k))
    if (!this.velocity) {
      this.velocity = new PingPong(sw, sh, this.type)
      this.back = makeTarget(sw, sh, this.type)
      this.div = makeTarget(sw, sh, this.type)
      this.pressure = new PingPong(sw, sh, this.type)
      this.viscous = new PingPong(sw, sh, this.type)
      this.dye = new PingPong(dw, dh, this.type)
      this.dyeBack = makeTarget(dw, dh, this.type)
    } else {
      this.velocity.setSize(sw, sh)
      this.back.setSize(sw, sh)
      this.div.setSize(sw, sh)
      this.pressure.setSize(sw, sh)
      this.viscous.setSize(sw, sh)
      this.dye.setSize(dw, dh)
      this.dyeBack.setSize(dw, dh)
    }
    this.simTexel = new THREE.Vector2(1 / sw, 1 / sh)
    this.dyeTexel = new THREE.Vector2(1 / dw, 1 / dh)
  }

  /* الماوس أو اللمس بإحداثيات الشاشة (px) */
  move(clientX, clientY) {
    const p = this.pointer
    p.x = clientX / window.innerWidth
    p.y = 1 - clientY / window.innerHeight
    p.moved = true
    p.last = this.time
  }

  pass(material, target) {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    // بنمسح الهدف قبل الرسم: بعض كروت الشاشة (موبايل/سفاري) بتسيب بقايا من غيره
    this.renderer.clear()
    this.renderer.render(this.scene, this.camera)
  }

  advect(field, back, srcTexel, dt, dissipation) {
    const { advect, bfecc } = this.m
    advect.uniforms.uVelocity.value = this.velocity.read.texture
    advect.uniforms.uTexel.value.copy(this.simTexel)
    advect.uniforms.uDt.value = dt
    advect.uniforms.uDissipation.value = 1
    // رايح...
    advect.uniforms.uSource.value = field.read.texture
    advect.uniforms.uDir.value = 1
    this.pass(advect, field.write)
    // ...وجاي = φ̄
    advect.uniforms.uSource.value = field.write.texture
    advect.uniforms.uDir.value = -1
    this.pass(advect, back)
    // تصحيح الخطأ ونقل للأمام
    bfecc.uniforms.uVelocity.value = this.velocity.read.texture
    bfecc.uniforms.uSource.value = field.read.texture
    bfecc.uniforms.uBack.value = back.texture
    bfecc.uniforms.uTexel.value.copy(this.simTexel)
    bfecc.uniforms.uSrcTexel.value.copy(srcTexel)
    bfecc.uniforms.uDt.value = dt
    bfecc.uniforms.uDissipation.value = dissipation
    this.pass(bfecc, field.write)
    field.swap()
  }

  splat(x, y, dx, dy, dye) {
    const { splat } = this.m
    splat.uniforms.uTime.value = this.time
    splat.uniforms.uAspect.value = this.aspect
    splat.uniforms.uPoint.value.set(x, y)
    splat.uniforms.uRadius.value = this.o.radius * (this.aspect < 1 ? 1.8 : 1)
    if (!this.lite) {
      splat.uniforms.uTarget.value = this.velocity.read.texture
      splat.uniforms.uValue.value.set(dx * this.o.force * 1000, dy * this.o.force * 1000, 0)
      this.pass(splat, this.velocity.write)
      this.velocity.swap()
    }
    splat.uniforms.uTarget.value = this.dye.read.texture
    splat.uniforms.uRadius.value *= 1.7
    splat.uniforms.uValue.value.set(dye, dye, dye)
    this.pass(splat, this.dye.write)
    this.dye.swap()
  }

  step(dt) {
    if (!this.velocity || !this.enabled) return
    dt = Math.min(dt, 1 / 30)
    this.time += dt
    const prev = this.renderer.getRenderTarget()
    const o = this.o
    const p = this.pointer

    // ماوس خامل: لو الزائر وقف، نقطة بتلف على منحنى هادي
    let fx = p.x
    let fy = p.y
    let active = p.moved
    if (this.time - p.last > o.idleAfter) {
      const t = (this.idleT += dt * 0.32)
      fx = 0.5 + 0.3 * Math.sin(t * 1.3) * Math.cos(t * 0.37)
      fy = 0.5 + 0.24 * Math.sin(t * 0.9 + 1.2)
      active = true
    }
    if (active && this._fx !== undefined) {
      const dx = fx - this._fx
      const dy = fy - this._fy
      const d = Math.hypot(dx, dy)
      p.speed += (Math.min(1, d * 30) - p.speed) * 0.2 // easedPace
      if (d > 0.00001) this.splat(fx, fy, dx, dy, 0.16 + 0.4 * p.speed)
    }
    this._fx = fx
    this._fy = fy
    p.moved = false

    if (this.lite) {
      const { scale } = this.m
      scale.uniforms.uSource.value = this.dye.read.texture
      scale.uniforms.uValue.value = o.dyeDissipation
      this.pass(scale, this.dye.write)
      this.dye.swap()
      this.renderer.setRenderTarget(prev)
      return
    }

    // ١) نقل السرعة
    this.advect(this.velocity, this.back, this.simTexel, dt, o.velocityDissipation)

    // ٣) لزوجة: (I − ν∆t∇²)v = v⁰
    const { jacobi, divergence, gradient, scale } = this.m
    if (o.viscosity > 0) {
      const alpha = 1 / (o.viscosity * dt)
      jacobi.uniforms.uTexel.value.copy(this.simTexel)
      jacobi.uniforms.uAlpha.value = alpha
      jacobi.uniforms.uRBeta.value = 1 / (4 + alpha)
      jacobi.uniforms.uB.value = this.velocity.read.texture
      let src = this.velocity.read
      for (let i = 0; i < o.viscousIterations; i++) {
        jacobi.uniforms.uX.value = src.texture
        this.pass(jacobi, this.viscous.write)
        this.viscous.swap()
        src = this.viscous.read
      }
      scale.uniforms.uSource.value = src.texture
      scale.uniforms.uValue.value = 1
      this.pass(scale, this.velocity.write)
      this.velocity.swap()
    }

    // ٤) التباعد
    divergence.uniforms.uVelocity.value = this.velocity.read.texture
    divergence.uniforms.uTexel.value.copy(this.simTexel)
    this.pass(divergence, this.div)

    // ٥) الضغط: ∇²p = ∇·v (بنبدأ من الضغط القديم مخفّف عشان يتقارب أسرع)
    scale.uniforms.uSource.value = this.pressure.read.texture
    scale.uniforms.uValue.value = 0.8
    this.pass(scale, this.pressure.write)
    this.pressure.swap()
    jacobi.uniforms.uTexel.value.copy(this.simTexel)
    jacobi.uniforms.uAlpha.value = -1
    jacobi.uniforms.uRBeta.value = 0.25
    jacobi.uniforms.uB.value = this.div.texture
    for (let i = 0; i < o.pressureIterations; i++) {
      jacobi.uniforms.uX.value = this.pressure.read.texture
      this.pass(jacobi, this.pressure.write)
      this.pressure.swap()
    }

    // ٦) طرح ميل الضغط
    gradient.uniforms.uPressure.value = this.pressure.read.texture
    gradient.uniforms.uVelocity.value = this.velocity.read.texture
    gradient.uniforms.uTexel.value.copy(this.simTexel)
    this.pass(gradient, this.velocity.write)
    this.velocity.swap()

    // ٧) الصبغة بتتنقل مع السائل وبتبهت
    this.advect(this.dye, this.dyeBack, this.dyeTexel, dt, o.dyeDissipation)

    this.renderer.setRenderTarget(prev)
  }

  get velocityTexture() {
    return this.velocity?.read.texture ?? null
  }
  /* tFluidMask: أثر الماوس */
  get maskTexture() {
    return this.dye?.read.texture ?? null
  }

  dispose() {
    for (const t of [this.velocity, this.pressure, this.viscous, this.dye]) t?.dispose()
    for (const t of [this.back, this.div, this.dyeBack]) t?.dispose()
    Object.values(this.m).forEach((m) => m.dispose())
    this.quad.geometry.dispose()
  }
}
