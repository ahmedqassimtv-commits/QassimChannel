import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ══ TextMotion — حركات الكلام (آمنة للعربي) ═══════════════════════════════
   قاعدة: العربي عمره ما يتقطّع لحروف (الحروف بتتشبك). بنقسم لسطور أو كلمات
   بس، ومعاها padding-block 0.14em و overflow ظاهر عشان النقط والتشكيل.

   splitLines(el): بيلف كل كلمة في span، ويجمّع الكلمات اللي على نفس السطر
   في .qz-line-wrap، وفي كل سطر span.qz-wipe-bar.
   wipeIn(el): المسحة: الشريط بيكبر من اليمين (scaleX 0→1)، السطر بيظهر
   (clip-path)، والشريط بيصغر لناحية الشمال (1→0). كل سطر بعد اللي قبله
   بـ 0.07 ثانية، أول ما العنصر يوصل 90% من الشاشة، مرة واحدة. */

export function splitLines(el) {
  if (el.dataset.qzSplit === 'done') unsplit(el)
  const text = el.textContent.trim().replace(/\s+/g, ' ')
  el.dataset.qzText = text
  el.textContent = ''
  const words = text.split(' ').map((w, i, arr) => {
    const s = document.createElement('span')
    s.className = 'qz-word'
    s.textContent = w + (i < arr.length - 1 ? ' ' : '')
    el.appendChild(s)
    return s
  })
  // تجميع حسب السطر
  const lines = []
  let top = null
  for (const w of words) {
    const t = Math.round(w.offsetTop)
    if (top === null || Math.abs(t - top) > 4) {
      lines.push([])
      top = t
    }
    lines[lines.length - 1].push(w)
  }
  el.textContent = ''
  const wraps = lines.map((ws) => {
    const wrap = document.createElement('span')
    wrap.className = 'qz-line-wrap'
    const inner = document.createElement('span')
    inner.className = 'qz-line'
    inner.textContent = ws.map((w) => w.textContent).join('').trim()
    const bar = document.createElement('span')
    bar.className = 'qz-wipe-bar'
    bar.setAttribute('aria-hidden', 'true')
    wrap.append(inner, bar)
    // مسافة بين السطور: لو العرض كبر والسطرين اتجمعوا، الكلمات متلزقش
    if (el.childNodes.length) el.appendChild(document.createTextNode(' '))
    el.appendChild(wrap)
    return wrap
  })
  el.dataset.qzSplit = 'done'
  el.setAttribute('aria-label', text)
  return wraps
}

export function unsplit(el) {
  if (el.dataset.qzText) el.textContent = el.dataset.qzText
  delete el.dataset.qzSplit
}

export function wipeIn(el, { delay = 0, scroll = true } = {}) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const wraps = splitLines(el)
  const lines = wraps.map((w) => w.querySelector('.qz-line'))
  const bars = wraps.map((w) => w.querySelector('.qz-wipe-bar'))
  if (reduce) return { kill() {} }
  gsap.set(lines, { clipPath: 'inset(0 0 0 100%)' })
  gsap.set(bars, { scaleX: 0, transformOrigin: '100% 50%' })
  const tl = gsap.timeline({ paused: true, delay })
  wraps.forEach((_, i) => {
    const at = i * 0.07
    tl.to(bars[i], { scaleX: 1, duration: 0.42, ease: 'power3.inOut' }, at)
      .set(lines[i], { clipPath: 'inset(0 0 0 0%)' }, at + 0.42)
      .set(bars[i], { transformOrigin: '0% 50%' }, at + 0.42)
      .to(bars[i], { scaleX: 0, duration: 0.42, ease: 'power3.inOut' }, at + 0.42)
  })
  let st = null
  if (scroll) {
    st = ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => tl.play() })
  } else tl.play()
  return {
    play: () => tl.play(),
    kill() {
      st?.kill()
      tl.kill()
    },
  }
}

/* الكشف البيضاوي: كل سطر جوه قناع بيضاوي صغير تحت، بيتمدد لحد ما السطر
   يبان كله، والسطر نفسه بيطلع من تحت لمكانه. سطر ورا سطر. */
export function ovalIn(el, { scroll = true, from = 'bottom' } = {}) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const wraps = splitLines(el)
  wraps.forEach((w) => w.querySelector('.qz-wipe-bar')?.remove())
  if (reduce) return { kill() {} }
  const at = from === 'top' ? '50% 0%' : '50% 100%'
  const lines = wraps.map((w) => w.querySelector('.qz-line'))
  gsap.set(wraps, { clipPath: `ellipse(20% 0% at ${at})` })
  gsap.set(lines, { yPercent: from === 'top' ? -40 : 40 })
  const tl = gsap.timeline({ paused: true })
  tl.to(wraps, { clipPath: `ellipse(100% 140% at ${at})`, duration: 1.3, ease: 'power2.inOut', stagger: 0.12 }, 0)
  tl.to(lines, { yPercent: 0, duration: 1.3, ease: 'power2.inOut', stagger: 0.1 }, 0.12)
  tl.set(wraps, { clearProps: 'clipPath' })
  let st = null
  if (scroll) st = ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => tl.play() })
  else tl.play()
  return {
    kill() {
      st?.kill()
      tl.kill()
    },
  }
}
