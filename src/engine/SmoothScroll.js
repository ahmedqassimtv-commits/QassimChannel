import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setLenis } from '../lib/scroll.js'

/* ══ السكرول الناعم المتزامن: Lenis + GSAP ScrollTrigger على نفس الساعة ══
   - Lenis واحد للموقع كله، ماشي على gsap.ticker (مش RAF منفصل)، فالسكرول
     والحركات المربوطة بيه بيتحسبوا في نفس الفريم بالظبط.
   - velocity: سرعة السكرول متنعّمة (lerp) للشرايط والمشاهد التفاعلية.
   - prefers-reduced-motion: من غير سكرول صناعي، والسرعة بتفضل صفر. */

gsap.registerPlugin(ScrollTrigger)

const state = { lenis: null, velocity: 0, direction: 1, progress: 0, users: 0 }
const listeners = new Set()

function tick(time) {
  const l = state.lenis
  if (l) l.raf(time * 1000)
  const raw = l ? l.velocity : 0
  state.velocity += (raw - state.velocity) * 0.12
  if (Math.abs(raw) > 0.01) state.direction = raw > 0 ? 1 : -1
}

export function startSmoothScroll() {
  state.users += 1
  if (state.lenis || state.users > 1) return state.lenis
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduce) {
    state.lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      touchMultiplier: 1.25,
      syncTouch: true,
      autoResize: true,
    })
    state.lenis.on('scroll', (l) => {
      state.progress = l.progress ?? 0
      ScrollTrigger.update()
      listeners.forEach((fn) => fn(l))
    })
    window.__qzLenis = state.lenis
    setLenis(state.lenis) // مشغّل السينما والبحث بيوقفوا السكرول من هنا
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return state.lenis
}

export function stopSmoothScroll() {
  state.users = Math.max(0, state.users - 1)
  if (state.users) return
  gsap.ticker.remove(tick)
  state.lenis?.destroy()
  state.lenis = null
  setLenis(null)
  if (window.__qzLenis) window.__qzLenis = null
}

export const scrollState = state
export const getLenis = () => state.lenis
export function onScroll(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
