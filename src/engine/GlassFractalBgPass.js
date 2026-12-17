import * as THREE from 'three'

/* ══ GlassFractalBgPass — خلفيات الزجاج المضلّع (صور الريبو) بشكل حي ═══════
   نفس صور /fractal/optimized ونفس فكرة الخلفية الحالية (صورة زجاج + صبغة
   الثيم + شرائح زجاج رأسية + إضاءة الماوس + تعتيم)، بس مرسومة على الكارت:
   - الشرائح زجاج حقيقي: كل شريحة عدسة أسطوانية بتكسر الصورة اللي وراها
     (انكسار + انحراف لوني خفيف على الحواف + لمعة رفيعة + ظل عند الحافة)
     بدل التدرج اللوني المرسوم.
   - الماوس السايل بيموّج الزجاج: سرعة السائل بتزق الشرائح والانكسار،
     وأثره بيخلي الزجاج يلقط نور.
   - الصورة بتنساب ببطء (زي الحركة الأصلية 22 ثانية) وبتتزحزح عكس الماوس.
   - تبديل القسم: الصورة الجديدة بتتحمّل الأول وبعدين بتدوب فوق القديمة.
   - الصبغة: إضاءة الصورة بتتلوّن بتدرّج ألوان الثيم (زي mix-blend: color). */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uImageA;
  uniform sampler2D uImageB;
  uniform vec2 uSizeA;
  uniform vec2 uSizeB;
  uniform float uMix;
  uniform sampler2D uVelocity;
  uniform sampler2D uMask;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;      // 0..1، y لفوق
  uniform vec2 uParallax;   // px
  uniform float uRib;       // عرض الشريحة px
  uniform float uRefraction;
  uniform float uDarkness;
  uniform float uDark;
  uniform float uScroll;
  uniform vec3 uInk;
  uniform vec3 uDeep;
  uniform vec3 uMoss;
  uniform vec3 uSoft;
  uniform vec3 uAccent;
  uniform vec3 uLight;
  uniform vec3 uCursorBg;
  uniform vec3 uOutline;
  uniform vec4 uCard;      // صندوق الهيرو (x, y, w, h) px من فوق شمال
  uniform float uCardCut;  // قطع زوايا الصندوق px
  uniform float uCardOn;
  uniform float uFilter;   // برا الصندوق: 0 ألوان، 1 رمادي مصبوغ

  vec3 hardLight(vec3 b, vec3 s) {
    return mix(2.0 * b * s, 1.0 - 2.0 * (1.0 - b) * (1.0 - s), step(0.5, s));
  }

  // object-fit: cover + حركة الانسياب + الزحزحة عكس الماوس
  vec2 coverUv(vec2 uv, vec2 size) {
    float drift = 0.5 - 0.5 * cos(uTime * 6.28318 / 22.0);
    float scale = 1.0 / (1.08 + 0.05 * drift);
    vec2 p = uv - 0.5;
    p += vec2(0.012, 0.008) * drift;
    p -= uParallax / uRes;
    p.y += uScroll;
    float ra = uRes.x / uRes.y;
    float ri = size.x / size.y;
    vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);
    return p * s * scale + 0.5;
  }

  // bias: بنقرا من مستوى أنعم في الـ mipmap = زجاج مصنفر (frosted)
  float lum(vec2 uv, float bias) {
    vec2 ua = coverUv(uv, uSizeA);
    vec2 ub = coverUv(uv, uSizeB);
    float a = texture2D(uImageA, ua, bias).r;
    float b = texture2D(uImageB, ub, bias).r;
    return mix(a, b, uMix);
  }

  // ألوان الثيم على إضاءة الصورة
  vec3 grade(float l) {
    vec3 c = mix(uInk, uDeep, smoothstep(0.0, 0.3, l));
    c = mix(c, uMoss, smoothstep(0.25, 0.7, l));
    c = mix(c, uSoft, smoothstep(0.7, 1.0, l) * 0.55);
    return c;
  }
  vec3 gradeLight(float l) {
    vec3 c = mix(uLight, uCursorBg, smoothstep(0.0, 0.6, l));
    return mix(c, mix(uOutline, uCursorBg, 0.5), smoothstep(0.6, 1.0, l) * 0.6);
  }

  void main() {
    vec2 px = vUv * uRes;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    float m = smoothstep(0.0, 1.0, texture2D(uMask, vUv).r);

    // الزجاج بيتموّج مع السائل: حدود الشرايح نفسها بتتزق وبتتلوّى سنة
    float ribX = px.x + clamp(vel.x * 0.02, -uRib * 0.8, uRib * 0.8) + sin(px.y * 0.0035 + uTime * 0.3) * 1.5;
    float cell = fract(ribX / uRib);
    float t = cell * 2.0 - 1.0;                       // -1..1 جوه الشريحة
    float n = t * sqrt(max(0.0, 1.0 - 0.3 * t * t));  // انحناء العدسة الأسطوانية

    // انكسار: كل شريحة بتعرض شريط من اللي وراها مقلوب ومضغوط
    float k = uRefraction * (1.0 + m * 0.9) / uRes.x;
    vec2 off = vec2(-n * k, 0.0) + clamp(vel * 0.00006, -0.012, 0.012);
    float ca = 0.0012 * (0.3 + abs(n)) * (1.0 + m);   // انحراف لوني على الحواف
    float bias = 1.6 - m * 0.4;                              // الأثر بيوضّح الزجاج شوية

    float lr = lum(vUv + off + vec2(ca, 0.0), bias);
    float lg = lum(vUv + off * 1.05, bias);
    float lb = lum(vUv + off * 1.1 - vec2(ca, 0.0), bias);
    float l = (lr + lg + lb) / 3.0;

    vec3 dark = grade(l);
    dark += (lr - lb) * mix(uSoft, uAccent, 0.5) * 0.4;
    vec3 light = gradeLight(l);
    vec3 col = mix(light, dark, uDark);

    // شكل الشريحة زي الخلفية الأصلية: نور رفيع في أولها، صافية في النص،
    // وبتغمق لحد آخرها — بس بنعومة أكتر عشان الانكسار باين
    float w = 1.5 / uRib;
    float hiA = 1.0 - smoothstep(0.0, w * 1.6, cell);
    float hiB = smoothstep(1.0 - w, 1.0, cell);
    float shade = smoothstep(0.35, 0.72, cell) * 0.5 + smoothstep(0.72, 1.0 - w, cell) * 0.28;
    shade *= 1.0 - 0.35 * m;                                  // النور بيعدّي من مكان الأثر
    col = mix(col, uInk, shade * mix(0.35, 1.0, uDark));
    vec3 glint = mix(mix(uOutline, uMoss, 0.35), uAccent, m);
    col += glint * (hiA * (0.13 + 0.3 * m) + hiB * 0.08);
    // لمعة عدسة ناعمة على ضهر كل شريحة، أقوى عند الماوس
    float lens = exp(-pow((cell - 0.22) * 7.0, 2.0));

    // إضاءة الماوس الهادية (480px زي الأصلية)
    vec2 dm = (px - uMouse * uRes) / 480.0;
    float glow = exp(-dot(dm, dm) * 2.2);
    col += mix(uOutline, uMoss, 0.4) * glow * mix(0.06, 0.16, uDark);
    col += glint * lens * (0.025 + 0.08 * glow + 0.12 * m);

    // توهج خافت في العمق (تحت يمين) زي الطبقة الأصلية
    vec2 dg = (vUv - vec2(0.74, -0.05)) * vec2(1.0, 1.3);
    col += uMoss * exp(-dot(dg, dg) * 3.0) * (0.12 + 0.05 * sin(uTime * 0.39)) * uDark;

    // صندوق الهيرو: جوه ألوان زاهية، وبرا بيروح لرمادي مصبوغ بلون الثيم
    if (uCardOn > 0.0) {
      vec2 q = vec2(px.x, uRes.y - px.y) - uCard.xy;      // من فوق شمال
      vec2 sz = uCard.zw;
      float dBox = min(min(q.x, sz.x - q.x), min(q.y, sz.y - q.y));
      float dCut1 = ((sz.x - q.x) + q.y - uCardCut) * 0.7071;           // فوق يمين
      float dCut2 = (q.x + (sz.y - q.y) - uCardCut) * 0.7071;           // تحت شمال
      float dist = min(dBox, min(dCut1, dCut2));
      float inside = clamp(dist + 0.5, 0.0, 1.0);
      float lum0 = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 filtered = hardLight(vec3(lum0 * 1.4), mix(uOutline, uMoss, 0.4)) * 0.62;
      vec3 outside = mix(col, filtered, uFilter);
      vec3 inner = col * (1.0 + 0.22 * uFilter) + uMoss * 0.06 * uFilter;
      col = mix(outside, inner, inside * uCardOn + (1.0 - uCardOn));
      // خط حافة رفيع 1px بلون الثيم
      float rim = (1.0 - smoothstep(0.0, 1.2, abs(dist))) * uFilter;
      col = mix(col, uAccent, rim * 0.55);
    }

    // التعتيم الفحمي + الإطار البيضاوي
    col = mix(col, uInk, uDarkness * uDark);
    float vig = smoothstep(0.35, 1.0, length((vUv - 0.5) * vec2(1.0, 1.0)) * 1.42);
    col = mix(col, mix(uLight, uInk, uDark), vig * mix(0.3, 0.85, uDark));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/* إعدادات كل قسم: نفس صور وقيم الخلفية الحالية */
export const GLASS_SECTIONS = {
  home: { img: '08', darkness: 0.5, rib: 44, refraction: 24 },
  movies: { img: '51', darkness: 0.52, rib: 40, refraction: 24 },
  series: { img: '01', darkness: 0.53, rib: 36, refraction: 22 },
  stories: { img: '106', darkness: 0.54, rib: 52, refraction: 20 },
  videos: { img: '01', darkness: 0.53, rib: 38, refraction: 24 },
  articles: { img: '106', darkness: 0.6, rib: 52, refraction: 18 },
  social: { img: '51', darkness: 0.5, rib: 42, refraction: 22 },
}

function srcFor(img) {
  const need = Math.max(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1)
  return `/fractal/optimized/${img}${need <= 1400 ? '-1200' : ''}.webp`
}

export default class GlassFractalBgPass {
  constructor(stage) {
    this.stage = stage
    this.order = 0
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
    this.quad.frustumCulled = false
    this.scene.add(this.quad)
    this.loader = new THREE.TextureLoader()
    // نفس المصدر: من غير CORS، فالتحميل المسبق اللي في الصفحة بيتستخدم
    this.loader.setCrossOrigin(undefined)
    this.cache = new Map()
    this.mouse = new THREE.Vector2(0.5, 0.5)
    this.parallax = new THREE.Vector2()
    this.section = null
    const c = stage.colors
    const empty = stage.blackTexture
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uImageA: { value: empty },
        uImageB: { value: empty },
        uSizeA: { value: new THREE.Vector2(1, 1) },
        uSizeB: { value: new THREE.Vector2(1, 1) },
        uMix: { value: 0 },
        uVelocity: { value: empty },
        uMask: { value: empty },
        uRes: stage.uniforms.uResolution,
        uTime: stage.uniforms.uTime,
        uMouse: { value: this.mouse },
        uParallax: { value: this.parallax },
        uRib: { value: 44 },
        uRefraction: { value: 24 },
        uDarkness: { value: 0.42 },
        uDark: stage.uniforms.uDark,
        uScroll: { value: 0 },
        uInk: { value: c.ink },
        uDeep: { value: c.deep },
        uMoss: { value: c.moss },
        uSoft: { value: c.accentSoft },
        uAccent: { value: c.accent },
        uLight: { value: c.x7 },
        uCursorBg: { value: c.cursorBg },
        uOutline: { value: c.outline },
        uCard: { value: new THREE.Vector4(0, 0, 1, 1) },
        uCardCut: { value: 0 },
        uCardOn: { value: 0 },
        uFilter: { value: 0 },
      },
    })
    this.quad.material = this.mat
  }

  load(img) {
    const src = srcFor(img)
    if (this.cache.has(src)) return this.cache.get(src)
    const p = new Promise((resolve, reject) => {
      this.loader.load(
        src,
        (tex) => {
          tex.colorSpace = THREE.NoColorSpace // صورة رمادية: بنقرا الإضاءة زي ما هي
          tex.minFilter = THREE.LinearMipmapLinearFilter
          tex.generateMipmaps = true
          tex.anisotropy = 4
          resolve(tex)
        },
        undefined,
        reject,
      )
    })
    this.cache.set(src, p)
    return p
  }

  /* القسم الحالي: الصورة الجديدة بتتحمّل وبعدين بتدوب فوق القديمة */
  async setSection(key) {
    const cfg = GLASS_SECTIONS[key] ?? GLASS_SECTIONS.home
    if (this.section === key) return
    this.section = key
    const u = this.mat.uniforms
    let tex
    try {
      tex = await this.load(cfg.img)
    } catch {
      return
    }
    if (this.section !== key || !this.stage.renderer) return
    const first = !this.ready
    if (first) {
      u.uImageA.value = tex
      u.uSizeA.value.set(tex.image.width, tex.image.height)
    } else {
      // الظاهرة دلوقتي (B بعد آخر دوبان) بتنزل لـ A، والجديدة بتيجي في B
      const showB = u.uMix.value > 0.5
      const vis = showB ? u.uImageB.value : u.uImageA.value
      const size = (showB ? u.uSizeB.value : u.uSizeA.value).clone()
      u.uImageA.value = vis
      u.uSizeA.value.copy(size)
    }
    u.uImageB.value = tex
    u.uSizeB.value.set(tex.image.width, tex.image.height)
    u.uMix.value = 0
    this.fade = { t: 0, dur: first ? 0.9 : 0.8 }
    this.to = { rib: cfg.rib, refraction: cfg.refraction, darkness: cfg.darkness }
    if (first) {
      u.uRib.value = cfg.rib
      u.uRefraction.value = cfg.refraction
      u.uDarkness.value = cfg.darkness
    }
    this.ready = true
  }

  preloadAll() {
    const run = () => Object.values(GLASS_SECTIONS).forEach((c) => this.load(c.img).catch(() => {}))
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
    else window.setTimeout(run, 1500)
  }

  resize() {}

  render(stage, dt) {
    const u = this.mat.uniforms
    const { pointer } = stage
    const e = 1 - Math.pow(0.02, dt)
    this.mouse.x += (pointer.x - this.mouse.x) * e
    this.mouse.y += (pointer.y - this.mouse.y) * e
    // زحزحة خفيفة عكس الماوس (زي الأصلية: -18px)
    this.parallax.x = (this.mouse.x - 0.5) * -18
    this.parallax.y = (this.mouse.y - 0.5) * -18
    if (this.fade) {
      this.fade.t += dt
      const x = Math.min(1, this.fade.t / this.fade.dur)
      u.uMix.value = x * x * (3 - 2 * x)
      if (x >= 1) this.fade = null
    }
    if (this.to) {
      const k = Math.min(1, dt * 3)
      u.uRib.value += (this.to.rib - u.uRib.value) * k
      u.uRefraction.value += (this.to.refraction - u.uRefraction.value) * k
      u.uDarkness.value += (this.to.darkness - u.uDarkness.value) * k
    }
    u.uScroll.value = -stage.scrollY * 0.00004
    // صندوق الهيرو (لو فيه): الإطار بيتبع عنصر الـ DOM بالظبط
    const card = stage.card
    if (card?.target?.isRendering) {
      const r = card.target.rect
      u.uCard.value.set(r.x, r.y, r.width, r.height)
      u.uCardCut.value = card.cut
      u.uFilter.value = card.filter
      u.uCardOn.value = 1
    } else {
      u.uCardOn.value = 0
    }
    u.uVelocity.value = stage.fluid?.velocityTexture ?? stage.blackTexture
    u.uMask.value = stage.fluid?.maskTexture ?? stage.blackTexture
    stage.renderer.setRenderTarget(null)
    stage.renderer.render(this.scene, this.camera)
  }

  dispose() {
    for (const p of this.cache.values()) p.then((t) => t.dispose()).catch(() => {})
    this.cache.clear()
    this.mat.dispose()
    this.quad.geometry.dispose()
  }
}
