/* ══ خلفية الموقع: خطوط كنتور رفيعة بس، بتتحرك ببطء ═════════════════════
   نفس شكل خطوط «عن أحمد» الثابتة، بس الخريطة بتتغيّر بهدوء مع الوقت.
   خطوط بس: مفيش ملو ولا تأثير ماوس. 30 فريم في الثانية تكفي للحركة البطيئة دي.
   mountLines(canvas) بترجّع دالة تنظيف. مع تقليل الحركة: فريم واحد ثابت. */

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res; uniform float time; uniform vec3 tint; uniform float alpha;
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
  vec2 q = gl_FragCoord.xy / res.y * 2.2;
  float n = snoise(vec3(q, time * .035)) * .7 + snoise(vec3(q * 2.1 + 5.2, time * .05)) * .3;
  float g = n * 6.;
  float f = fract(g);
  float w = fwidth(g);
  float line = 1. - smoothstep(0., w * 1.2, min(f, 1. - f));
  o = vec4(tint * line * alpha, line * alpha);
}`

export function mountLines(cv, { tint = '#E8C96A', alpha = 0.16 } = {}) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
  if (!gl) return () => {}
  cv.parentElement?.classList.add('has-lines')
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sh = (t, src) => {
    const s = gl.createShader(t)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const pg = gl.createProgram()
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS))
  gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS))
  gl.bindAttribLocation(pg, 0, 'p')
  gl.linkProgram(pg)
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
    cv.parentElement?.classList.remove('has-lines')
    return () => {}
  }
  gl.useProgram(pg)
  const U = Object.fromEntries(['res', 'time', 'tint', 'alpha'].map((n) => [n, gl.getUniformLocation(pg, n)]))
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.uniform3fv(U.tint, [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16) / 255))
  gl.uniform1f(U.alpha, alpha)

  let W = 0
  let H = 0
  const size = () => {
    const dpr = Math.min(1.25, devicePixelRatio || 1)
    W = cv.width = Math.round(innerWidth * dpr)
    H = cv.height = Math.round(innerHeight * dpr)
    gl.viewport(0, 0, W, H)
  }
  size()
  const t0 = performance.now() - Math.random() * 60000
  let raf = 0
  let last = 0
  const frame = (t) => {
    raf = still ? 0 : requestAnimationFrame(frame)
    if (t - last < 32) return
    last = t
    gl.uniform2f(U.res, W, H)
    gl.uniform1f(U.time, (t - t0) / 1000)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf && !still) raf = requestAnimationFrame(frame)
  }
  let rz = 0
  const onResize = () => {
    clearTimeout(rz)
    rz = setTimeout(() => {
      size()
      last = 0
      if (still) frame(performance.now())
    }, 150)
  }
  addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVis)
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    clearTimeout(rz)
    removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVis)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    cv.parentElement?.classList.remove('has-lines')
  }
}
