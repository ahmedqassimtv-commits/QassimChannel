import * as THREE from 'three'
import gsap from 'gsap'
import FluidCursorPass from './FluidCursorPass.js'
import GlassFractalBgPass from './GlassFractalBgPass.js'
import { PALETTES, paletteOf } from './palette.js'
import { scrollState } from './SmoothScroll.js'

/* ══ QassimzStage — مسرح WebGL واحد للموقع كله ═════════════════════════════
   - لوحة رسم واحدة ثابتة (canvas.qz-gl-canvas) وراء المحتوى، ومُعالج واحد.
   - الساعة: gsap.ticker (نفس ساعة السكرول الناعم)، وبتقف لما التاب يستخبى.
   - الطبقات (passes) بتترسم بالترتيب: خلفية الزجاج المضلّع ← المشاهد.
   - مزامنة DOM ← WebGL: أي عنصر عليه data-gl-target بيتسجل بـ track()؛
     كاميرا Orthographic بوحدات البكسل، فالمربع في الـ GL بيطابق مكان العنصر
     بالظبط وهو بيتحرك مع السكرول. العناصر برا الشاشة بتتعلّم isRendering=false.
   - applyTheme(name): ألوان الثيم كـ THREE.Color مشتركة بين كل الشيدرز،
     بتتحرك بـ gsap في 0.45 ثانية.
   - data-section-theme="light|dark": القسم اللي في نص الشاشة بيحدد uDark.
   - data-gl-bg="home|movies|...": القسم اللي في نص الشاشة بيختار صورة الزجاج. */

let instance = null

export default class QassimzStage {
  static get() {
    if (!instance) instance = new QassimzStage()
    return instance
  }

  constructor() {
    this.colors = {}
    for (const [k, hex] of Object.entries(PALETTES.green)) {
      this.colors[k] = new THREE.Color().setStyle(hex, THREE.SRGBColorSpace)
    }
    this.uniforms = {
      uTime: { value: 0 },
      uDark: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    }
    this.pointer = { x: 0.5, y: 0.5, px: 0, py: 0, inside: false }
    this.passes = []
    this.targets = new Set()
    this.scrollY = 0
    this.users = 0
    this.failed = false
    this.themeName = 'green'
    this.darkTarget = 1
  }

  /* ── تركيب/فك ─────────────────────────────────────────────────────────── */
  mount(canvas, { theme = 'green', fluid = true, section = 'home' } = {}) {
    this.users += 1
    if (this.renderer) return this
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      })
    } catch {
      // من غير WebGL: الخلفية CSS العادية بتفضل ظاهرة
      this.failed = true
      canvas.dataset.failed = 'true'
      return this
    }
    this.canvas = canvas
    const r = this.renderer
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    r.autoClear = false
    r.setClearColor(0x000000, 0)

    // كاميرا بوحدات البكسل: (0,0) فوق شمال، y لتحت سالب
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(0, 1, 0, -1, -1000, 1000)
    this.camera.position.z = 10

    this.blackTexture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
    this.blackTexture.needsUpdate = true

    if (fluid) this.fluid = new FluidCursorPass(r)
    this.bg = new GlassFractalBgPass(this)
    this.add(this.bg)
    this.bg.setSection(section)
    this.bg.preloadAll()

    this.applyTheme(theme, { instant: true })
    this.resize()

    this.onResize = () => this.resize()
    this.onPointer = (e) => {
      this.pointer.px = e.clientX
      this.pointer.py = e.clientY
      this.pointer.x = e.clientX / window.innerWidth
      this.pointer.y = 1 - e.clientY / window.innerHeight
      this.pointer.inside = true
      this.fluid?.move(e.clientX, e.clientY)
    }
    this.onLeave = (e) => {
      if (!e.relatedTarget) this.pointer.inside = false
    }
    this.onVisibility = () => {
      this.paused = document.hidden
    }
    this.onContextLost = (e) => {
      e.preventDefault()
      this.lost = true
    }
    this.onContextRestored = () => {
      this.lost = false
      this.resize()
    }
    window.addEventListener('resize', this.onResize)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    window.addEventListener('pointerdown', this.onPointer, { passive: true })
    document.addEventListener('pointerout', this.onLeave)
    document.addEventListener('visibilitychange', this.onVisibility)
    canvas.addEventListener('webglcontextlost', this.onContextLost)
    canvas.addEventListener('webglcontextrestored', this.onContextRestored)

    this.io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          const t = en.target.__qzGl
          if (t) t.isRendering = en.isIntersecting
        }
      },
      { rootMargin: '15% 0px 15% 0px' },
    )

    this.sectionIo = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue
          const d = en.target.dataset
          if (d.sectionTheme) this.setDark(d.sectionTheme !== 'light')
          if (d.glBg) this.setBackground(d.glBg)
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )

    this.tick = this.tick.bind(this)
    this.last = performance.now()
    gsap.ticker.add(this.tick)
    canvas.dataset.ready = 'true'
    return this
  }

  unmount() {
    this.users = Math.max(0, this.users - 1)
    if (this.users || !this.renderer) return
    gsap.ticker.remove(this.tick)
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('pointermove', this.onPointer)
    window.removeEventListener('pointerdown', this.onPointer)
    document.removeEventListener('pointerout', this.onLeave)
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored)
    this.io.disconnect()
    this.sectionIo.disconnect()
    gsap.killTweensOf(Object.values(this.colors))
    gsap.killTweensOf(this.uniforms.uDark)
    for (const p of this.passes) p.dispose?.()
    this.passes = []
    this.targets.clear()
    this.fluid?.dispose()
    this.blackTexture.dispose()
    this.renderer.dispose()
    this.renderer = null
    this.fluid = null
    this.bg = null
    instance = null
  }

  /* ── الطبقات ──────────────────────────────────────────────────────────── */
  add(pass) {
    this.passes.push(pass)
    this.passes.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    if (this.w) pass.resize?.(this.w, this.h, this.dpr)
    return pass
  }
  remove(pass) {
    this.passes = this.passes.filter((p) => p !== pass)
    pass.dispose?.()
  }

  /* ── مزامنة عنصر DOM مع الـ GL ───────────────────────────────────────── */
  track(el) {
    const t = { el, rect: { x: 0, y: 0, width: 0, height: 0 }, isRendering: false }
    el.__qzGl = t
    this.targets.add(t)
    this.io?.observe(el)
    this.measure(t)
    return t
  }
  untrack(t) {
    if (!t) return
    this.io?.unobserve(t.el)
    delete t.el.__qzGl
    this.targets.delete(t)
  }
  measure(t) {
    const r = t.el.getBoundingClientRect()
    t.rect.x = r.left
    t.rect.y = r.top
    t.rect.width = r.width
    t.rect.height = r.height
  }
  /* مكان مركز العنصر بإحداثيات الكاميرا */
  place(object3d, t) {
    object3d.position.x = t.rect.x + t.rect.width / 2
    object3d.position.y = -(t.rect.y + t.rect.height / 2)
  }

  /* خلفية القسم (home / videos / movies ...) */
  setBackground(key) {
    this.bg?.setSection(key)
  }

  /* ── الأقسام الفاتحة/الداكنة ─────────────────────────────────────────── */
  observeSections(root = document) {
    if (!this.sectionIo) return () => {}
    const els = [...root.querySelectorAll('[data-section-theme], [data-gl-bg]')]
    els.forEach((el) => this.sectionIo.observe(el))
    return () => els.forEach((el) => this.sectionIo?.unobserve(el))
  }
  setDark(dark) {
    const v = dark ? 1 : 0
    if (v === this.darkTarget) return
    this.darkTarget = v
    gsap.to(this.uniforms.uDark, { value: v, duration: 0.6, ease: 'power2.inOut', overwrite: true })
    document.documentElement.dataset.qzSection = dark ? 'dark' : 'light'
  }

  /* ── الثيم ─────────────────────────────────────────────────────────────── */
  applyTheme(name, { instant = false } = {}) {
    this.themeName = name
    const pal = paletteOf(name)
    const tmp = new THREE.Color()
    for (const [k, hex] of Object.entries(pal)) {
      const c = this.colors[k]
      tmp.setStyle(hex, THREE.SRGBColorSpace)
      if (instant) {
        gsap.killTweensOf(c)
        c.copy(tmp)
      } else {
        gsap.to(c, { r: tmp.r, g: tmp.g, b: tmp.b, duration: 0.45, ease: 'power2.inOut', overwrite: true })
      }
    }
  }

  /* ── الحجم والفريم ────────────────────────────────────────────────────── */
  resize() {
    if (!this.renderer) return
    const w = window.innerWidth
    const h = window.innerHeight
    this.w = w
    this.h = h
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(w, h, false)
    this.camera.right = w
    this.camera.bottom = -h
    this.camera.updateProjectionMatrix()
    this.uniforms.uResolution.value.set(w, h)
    this.fluid?.resize(w, h)
    for (const p of this.passes) p.resize?.(w, h, this.dpr)
    for (const t of this.targets) this.measure(t)
  }

  tick() {
    if (!this.renderer || this.paused || this.lost) return
    const now = performance.now()
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.uniforms.uTime.value += dt
    this.scrollY = scrollState.lenis ? scrollState.lenis.animatedScroll : window.scrollY

    for (const t of this.targets) if (t.isRendering) this.measure(t)

    this.fluid?.step(dt)
    const r = this.renderer
    r.setRenderTarget(null)
    r.clear()
    for (const p of this.passes) p.render(this, dt)
    r.setRenderTarget(null)
    r.render(this.scene, this.camera)
  }
}
