import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import FluidCursorPass from '../../engine/FluidCursorPass.js'

/* ══ الهيرو: أبيض وأسود، والألوان بتظهر مكان ما عينك (الماوس) بتعدّي ════════
   صورة الحلقة بتترسم على WebGL بدرجتين (ليل وفضة)، وأثر الماوس السايل
   (FluidCursorPass بتاعنا) بيكشف الصورة بألوانها الحقيقية بحافة عضوية،
   وبيختفي على مهله. لو الماوس وقف، أثر خفيف بيلف لوحده.
   مفيش WebGL أو الزائر مقلّل الحركة: الصورة العادية بتفضل زي ما هي. */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uImage;
  uniform sampler2D uMask;
  uniform vec2 uCover;
  uniform float uTime;
  uniform float uIn;
  uniform vec3 uDark;
  uniform vec3 uLight;
  uniform vec3 uLamp;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 uv = (vUv - 0.5) * uCover + 0.5;
    vec3 c = texture2D(uImage, uv).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 mono = mix(uDark, uLight, smoothstep(0.04, 0.96, l));
    float n = vnoise(gl_FragCoord.xy * 0.012 + uTime * 0.5) * 0.12;
    float m = texture2D(uMask, vUv).r + n - 0.06;
    float reveal = smoothstep(0.08, 0.2, m);
    float rim = smoothstep(0.04, 0.08, m) - reveal;
    vec3 col = mix(mono, c, reveal);
    col += uLamp * rim * 0.35;
    gl_FragColor = vec4(col, uIn);
    #include <colorspace_fragment>
  }
`

export default function HeroFluid({ src }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
    } catch {
      return undefined
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    renderer.setPixelRatio(dpr)
    const fluid = new FluidCursorPass(renderer, { simScale: 0.2, dyeScale: 0.35, radius: 0.0026, force: 5, dyeDissipation: 0.962 })
    const scene = new THREE.Scene()
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const col = (hex) => new THREE.Color().setStyle(hex, THREE.SRGBColorSpace)
    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
    black.needsUpdate = true
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthTest: false,
      uniforms: {
        uImage: { value: black },
        uMask: { value: black },
        uCover: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uIn: { value: 0 },
        uDark: { value: col('#0d0c0f') },
        uLight: { value: col('#e4e3e6') },
        uLamp: { value: col('#dfe164') },
      },
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    quad.frustumCulled = false
    scene.add(quad)

    let tex = null
    let imgW = 16
    let imgH = 9
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    loader.load(
      src,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace
        tex = t
        imgW = t.image.width
        imgH = t.image.height
        // يوتيوب بيرجّع 120px رمادي لو مفيش نسخة عالية: نسيب الصورة العادية
        if (imgW <= 120) return
        mat.uniforms.uImage.value = t
        fit()
        canvas.dataset.ready = 'true'
      },
      undefined,
      () => {},
    )

    let w = 1
    let h = 1
    const fit = () => {
      const r = canvas.getBoundingClientRect()
      w = Math.max(1, r.width)
      h = Math.max(1, r.height)
      renderer.setSize(w, h, false)
      fluid.resize(w, h)
      const ra = w / h
      const ri = imgW / imgH
      mat.uniforms.uCover.value.set(ra > ri ? 1 : ra / ri, ra > ri ? ri / ra : 1)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(canvas)

    // الماوس بإحداثيات اللوحة نفسها
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientY > r.bottom || e.clientY < r.top) return
      fluid.pointer.x = (e.clientX - r.left) / r.width
      fluid.pointer.y = 1 - (e.clientY - r.top) / r.height
      fluid.pointer.moved = true
      fluid.pointer.last = fluid.time
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    let raf = 0
    let last = performance.now()
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible || document.hidden || !tex) return
      fluid.step(dt)
      mat.uniforms.uTime.value += dt
      mat.uniforms.uIn.value = Math.min(1, mat.uniforms.uIn.value + dt * 1.2)
      mat.uniforms.uMask.value = fluid.maskTexture
      renderer.setRenderTarget(null)
      renderer.render(scene, cam)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      ro.disconnect()
      io.disconnect()
      fluid.dispose()
      tex?.dispose()
      black.dispose()
      mat.dispose()
      quad.geometry.dispose()
      renderer.dispose()
    }
  }, [src])
  return <canvas ref={ref} className="q4-hero-fluid" aria-hidden="true" />
}
