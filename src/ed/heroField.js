/* ══ اللي جوه لوجو الافتتاحية: خريطة كنتور حيّة بلون واحد ══════════════
   خطوط ارتفاعات عضوية (زي خريطة تضاريس) بدرجات لون واحد، بتتحرك ببطء.
   الماوس بيعمل تلّ ناعم تحته والخطوط بتتني حواليه، وبيرجع مكانه بهدوء
   (كل حاجة بتتنعّم، مفيش وقفة مفاجئة). مع السكرول الخريطة بتكبر شوية.
   mountHeroField(canvas, { tint }) بترجّع { setProgress, destroy }.
   من غير WebGL2: الكانفس بيتساب بلون الخلفية. مع تقليل الحركة: فريم ثابت. */

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res; uniform float time, hover, prog; uniform vec2 mouse; uniform vec3 tint;
vec3 m289(vec3 x){return x - floor(x * (1. / 289.)) * 289.;} vec4 m289(vec4 x){return x - floor(x * (1. / 289.)) * 289.;}
vec4 perm(vec4 x){return m289(((x * 34.) + 1.) * x);} vec4 tis(vec4 r){return 1.79284291400159 - .85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1. / 6., 1. / 3.); const vec4 D = vec4(0., .5, 1., 2.);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1. - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy; i = m289(i);
  vec4 p = perm(perm(perm(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
  float n_ = .142857142857; vec3 ns = n_ * D.wyz - D.xzx; vec4 j = p - 49. * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7. * x_); vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1. - abs(x) - abs(y); vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2. + 1.; vec4 s1 = floor(b1) * 2. + 1.; vec4 sh = -step(h, vec4(0.));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
  vec4 nm = tis(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3))); p0 *= nm.x; p1 *= nm.y; p2 *= nm.z; p3 *= nm.w;
  vec4 m = max(.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m = m * m;
  return 42. * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
void main(){
  vec2 q = (gl_FragCoord.xy - .5 * res) / res.y;
  vec2 m = (mouse - .5) * vec2(res.x / res.y, 1.);
  float d = distance(q, m);
  float bump = exp(-d * d * 10.) * hover;
  q += (q - m) * -.22 * bump;
  float sc = 1.45 + 2.3 * (1. - smoothstep(0., .8, prog));
  float n = snoise(vec3(q * sc, time * .045)) * .62 + snoise(vec3(q * sc * 2.2 + 7.3, time * .07)) * .22 + bump * .32;
  float g = n * 7.;
  float f = fract(g);
  float lv = floor(g);
  float w = fwidth(g);
  float line = 1. - smoothstep(0., w * 1.6, min(f, 1. - f));
  float shade = .5 + .5 * sin(lv * 1.9 + 1.3);
  vec3 col = tint * (.07 + .2 * shade) + tint * line * (.55 + .45 * bump) + tint * bump * .16;
  float lift = 1. - smoothstep(.5, .85, prog);
  col *= 1. + lift * 1.1;
  col = max(col, tint * .3 * lift); // اللوجو فوق مايختفيش في أي حتة غامقة من الخريطة
  float gr = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + time * 3.1) * 43758.5453);
  col += (gr - .5) * .03;
  o = vec4(col, 1.);
}`

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export function mountHeroField(cv, { tint = '#F0A34A', dprMax = 1.5, progress = 0, paused = null } = {}) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return { setProgress() {}, destroy() {} }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sh = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const pg = gl.createProgram()
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS))
  gl.bindAttribLocation(pg, 0, 'p')
  gl.linkProgram(pg)
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return { setProgress() {}, destroy() {} }
  gl.useProgram(pg)
  const U = Object.fromEntries(['res', 'time', 'hover', 'prog', 'mouse', 'tint'].map((n) => [n, gl.getUniformLocation(pg, n)]))
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.uniform3fv(U.tint, hex(tint))

  let W = 0
  let H = 0
  const size = () => {
    const r = cv.getBoundingClientRect()
    const dpr = Math.min(dprMax, devicePixelRatio || 1)
    W = cv.width = Math.max(1, Math.round(r.width * dpr))
    H = cv.height = Math.max(1, Math.round(r.height * dpr))
    gl.viewport(0, 0, W, H)
  }
  size()

  // الماوس والوجود بيتنعّموا: التل بيتبع المؤشر ويختفي بالراحة لما يمشي
  let mx = 0.5
  let my = 0.55
  let tx = 0.5
  let ty = 0.55
  let hv = 0
  let th = 0
  let prog = progress
  let lastMove = -1e9
  let raf = 0
  let visible = true
  let t0 = performance.now()
  let prev = 0

  const frame = (t) => {
    const dt = Math.min(0.05, (t - (prev || t)) / 1000)
    prev = t
    // خلفية الموقع بتستريح وهي متغطية (افتتاحية الرئيسية بتغطيها)
    if (paused && paused()) {
      raf = still ? 0 : requestAnimationFrame(frame)
      return
    }
    if (t - lastMove > 2200) th = 0
    const k = 1 - Math.exp(-dt * 4)
    mx += (tx - mx) * k
    my += (ty - my) * k
    hv += (th - hv) * (1 - Math.exp(-dt * 2.2))
    gl.uniform2f(U.res, W, H)
    gl.uniform1f(U.time, (t - t0) / 1000)
    gl.uniform1f(U.hover, hv)
    gl.uniform1f(U.prog, prog)
    gl.uniform2f(U.mouse, mx, my)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    raf = still ? 0 : requestAnimationFrame(frame)
  }
  const wake = () => {
    if (!raf && visible && !document.hidden) {
      prev = 0
      raf = requestAnimationFrame(frame)
    }
  }
  const sleep = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const r = cv.getBoundingClientRect()
    tx = (e.clientX - r.left) / r.width
    ty = 1 - (e.clientY - r.top) / r.height
    th = 1
    lastMove = performance.now()
    if (still) wake()
  }
  const onLeave = () => {
    th = 0
  }
  const onVis = () => (document.hidden ? sleep() : wake())
  let rz = 0
  const onResize = () => {
    clearTimeout(rz)
    rz = setTimeout(() => {
      size()
      if (still) wake()
    }, 120)
  }
  addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  document.addEventListener('visibilitychange', onVis)
  addEventListener('resize', onResize)
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting
    if (visible) wake()
    else sleep()
  })
  io.observe(cv)
  wake()

  return {
    setProgress(p) {
      prog = p
      if (still) wake()
    },
    destroy() {
      sleep()
      io.disconnect()
      clearTimeout(rz)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      removeEventListener('resize', onResize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
