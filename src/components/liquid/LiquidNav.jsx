import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu as MenuIcon, Search, X } from 'lucide-react'
import BrandLogo from '../brand/BrandLogo.jsx'
import { NAV, sectionKey } from '../nav/navConfig.js'
import { normalizeAr } from '../nav/searchIndex.js'
import { useCinema } from '../qz/CinemaPlayer.jsx'
import { playGlassMorph, playGlassTap } from '../../utils/glassSound.js'
import DaylightThemeSwitch from '../ui/DaylightThemeSwitch.jsx'
import { setThemeWithWipe, THEME_META, useTheme } from '../../utils/theme.js'
import { LENS, lensMap, lensAvailable } from './lens.js'
import { GlassIcon } from './GlassIcon.jsx'
import { animate, clamp, lerp, LOOK, reducedMotion, smooth, spring, SPRINGS, step } from './physics.js'

/* ══ النافبار السائل — زجاج وحركة مكتوبين من الصفر ══════════════════════
   شغال على كل المتصفحات (كروم، سفاري، فايرفوكس، إيدج) من غير WebGL:
   - الجسم: زجاج (backdrop-filter) بحافة بتلمع، ونور بيمشي ورا الماوس،
     وبيتنفخ تحت الماوس على زنبركين مش مع بعض (بيتهز زي النقطة)، والضغطة
     بتكبّره وبتنوّر مكانها.
   - العدسة: على القسم اللي انت فيه. لما تختار قسم تاني بتطلع زجاج شفاف،
     بتتمط وتكبّر الكلام اللي بتعدّي عليه، وتستقر وتنوّر لما توصل.
   - القوايم (الفِردِكت، مساحة، والقائمة على الموبايل): بتنتفخ من جسم النافبار
     وماسكة فيه برقبة سايلة (فلتر goo في SVG) بتترفّع وتتقطع برجّة، والاختيارات
     بتظهر ورا بعض. القفل نفس الحركة بالعكس وأسرع.
   - البحث: النافبار كله بيتحوّل لخانة بحث (عرض على زنبرك وارتفاع على زنبرك
     تاني بارتداد)، والأقسام بتطلع من آخرها نقط، والنتايج بتنزل منها زي القايمة.
   الأرقام كلها في physics.js، مقاسة من مكتبة Liquid Glass UI. */

const SEARCH_W = 560

/* بيتابع مقاس الجسم: بيمط الخريطة على طول، وبيعيد حسابها لما المقاس يهدى */
function useLens(bgRef, imgRef) {
  const [on] = useState(lensAvailable)
  useEffect(() => {
    const el = bgRef.current
    const fe = imgRef.current
    if (!on || !el || !fe) return undefined
    let size = ''
    let made = ''
    let timer = 0
    const make = () => {
      const [w, h] = size.split('x').map(Number)
      if (!w || !h || made === size) return
      made = size
      fe.setAttribute('href', lensMap(w, h))
    }
    const ro = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth)
      const h = Math.round(el.offsetHeight)
      const next = `${w}x${h}`
      if (next === size) return
      size = next
      fe.setAttribute('width', String(w))
      fe.setAttribute('height', String(h))
      if (!made) make()
      clearTimeout(timer)
      timer = window.setTimeout(make, 160)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      clearTimeout(timer)
    }
  }, [on, bgRef, imgRef])
  return on
}
const DROP = 44

export default function LiquidNav({ searchIndex = [] }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cinema = useCinema()
  const active = sectionKey(pathname)

  const stageRef = useRef(null)
  const barRef = useRef(null)
  const rowRef = useRef(null)
  const lensRef = useRef(null)
  const magRef = useRef(null)
  const lightRef = useRef(null)
  const glassBgRef = useRef(null)
  const lensImgRef = useRef(null)
  const lens = useLens(glassBgRef, lensImgRef)
  const blobBarRef = useRef(null)
  const blobMenuRef = useRef(null)
  const menuBgRef = useRef(null)
  const menuRef = useRef(null)
  const dropRefs = useRef([])
  const dropBtnRefs = useRef([])
  const itemRefs = useRef({})
  const inputRef = useRef(null)

  const [menuKey, setMenuKey] = useState(null) // القايمة المفتوحة
  const [menuShown, setMenuShown] = useState(false) // الاختيارات ظاهرة
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [dropsOut, setDropsOut] = useState(false)
  const [picked, setPicked] = useState(active)
  const [tone, setTone] = useState('dark') // لون الزجاج حسب اللي وراه
  const theme = useTheme()
  const switchRef = useRef(null)
  const [toast, setToast] = useState(null)
  const cycleTheme = useCallback((nextRaw) => {
    const next = nextRaw === 'blue' ? 'gold' : nextRaw
    setThemeWithWipe(next, switchRef.current)
    const meta = THEME_META[next]
    if (meta) {
      setToast({ key: Date.now(), label: meta.label, accent: meta.accent })
      window.setTimeout(() => setToast(null), 1650)
    }
  }, [])

  /* الزجاج بيقرا اللي وراه: صفحة فاتحة = زجاج فاتح وكلام غامق (زي المكتبة) */
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const nav = stageRef.current
      if (!nav) return
      const r = nav.getBoundingClientRect()
      const ys = [r.top + r.height / 2, r.bottom + 30]
      let lum = 0
      let n = 0
      for (const y of ys) {
        for (const x of [r.left + r.width * 0.25, r.left + r.width * 0.75]) {
          const el = document.elementsFromPoint(x, y).find((e) => !nav.contains(e) && !e.closest?.('.lq-nav, .qz-fhost'))
          for (let a = el; a; a = a.parentElement) {
            const cs = getComputedStyle(a)
            if (cs.backgroundImage !== 'none' && !cs.backgroundImage.startsWith('linear-gradient') && !cs.backgroundImage.startsWith('radial-gradient')) {
              n += 1 // صورة: غالباً غامقة
              break
            }
            const m = cs.backgroundColor.match(/[\d.]+/g)
            if (m && (m[3] === undefined || Number(m[3]) > 0.5)) {
              const [cr, cg, cb] = m.slice(0, 3).map(Number)
              lum += (0.2126 * cr + 0.7152 * cg + 0.0722 * cb) / 255
              n += 1
              break
            }
          }
        }
      }
      setTone(n && lum / n > 0.62 ? 'light' : 'dark')
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    const t = window.setTimeout(queue, 300)
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('scroll', queue)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [pathname])

  useEffect(() => setPicked(active), [active])

  /* ── حالة الفيزياء (refs، مش state: بتتغير كل فريم) ── */
  const S = useRef(null)
  if (!S.current) {
    S.current = {
      hover: false,
      down: false,
      press: spring(),
      gx: spring(),
      gy: spring(),
      scale: spring(1),
      lens: { x: spring(), w: spring(), travel: spring(), ready: false, was: false },
      menu: { p: spring(), recoil: spring(), open: false, detached: false, anchor: null, size: null },
      morph: { w: spring(), h: spring(), calm: spring(), on: false, from: 0 },
      drops: [spring(), spring(), spring(), spring()],
      dropsOn: false,
      dropClock: 0,
      px: 0,
      py: 0,
      lx: spring(),
      ly: spring(),
      lo: spring(),
      geo: null,
    }
  }

  const results = useMemo(() => {
    const q = normalizeAr(query.trim())
    if (!q) return []
    return searchIndex.filter((it) => it.key.includes(q)).slice(0, 7)
  }, [query, searchIndex])

  const menuItems = useMemo(() => {
    if (searching) return results
    if (menuKey === 'all') return NAV.flatMap((n) => (n.children ? n.children : [{ ...n, sub: n.sub ?? '' }]))
    return NAV.find((n) => n.key === menuKey)?.children ?? []
  }, [menuKey, searching, results])

  /* ── المقاسات ── */
  const measure = useCallback(() => {
    const stage = stageRef.current
    const bar = barRef.current
    if (!stage || !bar) return
    const s = stage.getBoundingClientRect()
    const b = bar.getBoundingClientRect()
    const items = {}
    for (const [k, el] of Object.entries(itemRefs.current)) {
      if (!el || !el.offsetParent) continue
      const r = el.getBoundingClientRect()
      items[k] = { x: r.left - s.left, w: r.width, y: r.top - s.top, h: r.height }
    }
    S.current.geo = { w: b.width, h: b.height, items, vw: window.innerWidth }
  }, [])

  /* ── فريم واحد: كل الزنبركات وكل الكتابة على العناصر ── */
  const frame = useCallback((dt) => {
    const st = S.current
    const g = st.geo
    if (!g) return false
    let moving = false
    const W = g.w
    const H = g.h

    /* الجسم: انتفاخ وضغطة */
    const cap = 1 + (LOOK.maxGrowPx * 2) / Math.max(W, 1)
    const target = st.down ? Math.min(LOOK.pressScale, cap + 0.02) : st.hover ? Math.min(LOOK.hoverScale, cap) : 1
    moving = step(st.press, st.down ? 1 : 0, SPRINGS.press, dt) || moving
    moving = step(st.gx, st.hover ? 1 : 0, SPRINGS.hoverX, dt) || moving
    moving = step(st.gy, st.hover ? 1 : 0, SPRINGS.hoverY, dt) || moving
    moving = step(st.scale, target, SPRINGS.press, dt) || moving
    // التهزّة: العرض والطول بيرتدوا مش مع بعض، والطول بياخد أكتر (البار عريض)
    const sx = st.scale.x + (LOOK.hoverGrow * 0.15 * (st.gx.x - st.gy.x) * 6) / Math.max(W / H, 1)
    const sy = st.scale.x + LOOK.hoverGrow * 0.5 * (st.gy.x - st.gx.x) + 0.05 * st.press.x

    /* البحث: النافبار بيتحوّل لخانة */
    const m = st.morph
    const searchW = Math.min(SEARCH_W, g.vw - 24 - (st.dropsOn ? 0 : 0))
    moving = step(m.w, m.on ? 1 : 0, m.on ? SPRINGS.morphMain : SPRINGS.morphMain, dt) || moving
    moving = step(m.h, m.on ? 1 : 0, SPRINGS.morphCross, dt) || moving
    moving = step(m.calm, m.on ? 1 : 0, SPRINGS.calm, dt) || moving
    const bodyW = lerp(W, searchW, clamp(m.w.x, -0.2, 1.2))
    const bodyH = H * (1 + 0.18 * Math.sin(Math.PI * clamp(m.h.x)) * (m.on ? 1 : 0.4))
    const bodyX = (W - bodyW) / 2
    const radius = bodyH / 2

    // ox/oy: طبقة الـ goo أكبر من المسرح (عشان الرقبة والقايمة)، فأشكالها مزاحة
    const setBody = (el, ox = 0, oy = 0) => {
      if (!el) return
      el.style.width = `${bodyW}px`
      el.style.height = `${bodyH}px`
      el.style.left = `${bodyX + ox}px`
      el.style.top = `${(H - bodyH) / 2 + oy}px`
      el.style.borderRadius = `${radius}px`
      el.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
    }
    setBody(glassBgRef.current)
    setBody(blobBarRef.current, 60, 40)
    if (rowRef.current) {
      const c = clamp(m.calm.x)
      rowRef.current.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
      rowRef.current.style.opacity = String(1 - smooth(0, 0.35, c))
      rowRef.current.style.filter = c > 0.01 && c < 0.99 ? `blur(${(c * 6).toFixed(2)}px)` : 'none'
    }

    /* نور الماوس جوه الجسم */
    moving = step(st.lx, st.px, SPRINGS.slide, dt) || moving
    moving = step(st.ly, st.py, SPRINGS.slide, dt) || moving
    moving = step(st.lo, st.hover && !m.on ? 1 : 0, SPRINGS.calm, dt) || moving
    if (lightRef.current) {
      const r = clamp(LOOK.light.size * Math.max(bodyW, bodyH), LOOK.light.min, LOOK.light.max)
      lightRef.current.style.background = `radial-gradient(${r}px circle at ${st.lx.x}px ${st.ly.x}px, rgb(255 255 255 / ${(
        LOOK.light.strengthDark * st.lo.x
      ).toFixed(3)}), transparent 70%)`
      lightRef.current.style.borderRadius = `${radius}px`
      lightRef.current.style.width = `${bodyW}px`
      lightRef.current.style.height = `${bodyH}px`
      lightRef.current.style.left = `${bodyX}px`
      lightRef.current.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
    }

    /* العدسة */
    const L = st.lens
    const goal = g.items[st.pickedKey]
    if (goal && lensRef.current) {
      if (!L.ready) {
        L.x.x = goal.x
        L.w.x = goal.w
        L.ready = true
      }
      moving = step(L.x, goal.x, SPRINGS.slide, dt) || moving
      moving = step(L.w, goal.w, SPRINGS.slide, dt) || moving
      const traveling = Math.abs(L.x.x - goal.x) > goal.w * LOOK.travelClear
      moving = step(L.travel, traveling ? 1 : 0, SPRINGS.press, dt) || moving
      const tp = clamp(L.travel.x, -0.12, 1.15)
      const pc = clamp(tp)
      const lw = L.w.x * (1 + LOOK.travelW * tp)
      const lh = goal.h * (1 + LOOK.travelH * tp)
      const cx = L.x.x + L.w.x / 2
      const cy = goal.y + goal.h / 2
      const lens = lensRef.current
      lens.style.width = `${lw}px`
      lens.style.height = `${lh}px`
      lens.style.transform = `translate(${cx - lw / 2}px, ${cy - lh / 2}px)`
      lens.style.setProperty('--clear', pc.toFixed(3))
      lens.style.opacity = String(1 - clamp(m.calm.x) * 1.5)
      // لما توصل: نور خفيف
      if (L.was && !traveling) lens.animate?.([{ boxShadow: '0 0 0 0 rgb(255 255 255 / 0.5), 0 0 24px 6px rgb(var(--qz-glow-rgb) / 0.45)' }, { boxShadow: '0 0 0 0 rgb(255 255 255 / 0), 0 0 0 0 rgb(var(--qz-glow-rgb) / 0)' }], { duration: 520, easing: 'ease-out' })
      L.was = traveling
      // الكلام اللي تحت العدسة: بلون الاختيار وهي واقفة، ومتكبّر وهي ماشية
      if (magRef.current) {
        const mag = magRef.current
        const z = 1 + LOOK.magnify * pc
        const top = cy - lh / 2
        const left = cx - lw / 2
        mag.style.clipPath = `inset(${top}px ${g.w - (left + lw)}px ${g.h - (top + lh)}px ${left}px round ${lh / 2}px)`
        mag.style.transformOrigin = `${cx}px ${cy}px`
        mag.style.transform = `scale(${z.toFixed(4)})`
        mag.style.setProperty('--clear', pc.toFixed(3))
        mag.style.opacity = String(1 - clamp(m.calm.x) * 1.5)
      }
    }

    /* القايمة / نتايج البحث: بتنتفخ من الجسم برقبة */
    const M = st.menu
    const want = M.open ? 1 : 0
    moving = step(M.p, want, M.open ? SPRINGS.menuOpen : SPRINGS.menuClose, dt) || moving
    const p = clamp(M.p.x, 0, 1.05)
    if (M.anchor && M.size) {
      const a = M.anchor
      const fullW = M.size.w
      const fullH = M.size.h
      const gap = 16 * smooth(LOOK.menu.detachAt, 0.75, p)
      // الرقبة اتقطعت: رجّة
      const detached = gap > 11
      if (detached && !M.detached && M.open) M.recoil.v = 260
      M.detached = detached
      moving = step(M.recoil, 0, SPRINGS.recoil, dt) || moving
      const w = lerp(Math.min(a.w, fullW), fullW, smooth(0, 0.8, p))
      const h = lerp(a.h * 0.7, fullH, p)
      const cxm = clamp(a.x + a.w / 2, fullW / 2 - 40, W - fullW / 2 + 40)
      const x = lerp(a.x + a.w / 2, cxm, smooth(0, 0.6, p)) - w / 2
      const y = lerp(H / 2 - (a.h * 0.7) / 2, H + gap, smooth(0, 1, p)) + M.recoil.x * 0.04
      const r = lerp(a.h / 2, 24, smooth(0.3, 0.9, p))
      const vis = p > 0.002 ? '1' : '0'
      for (const el of [blobMenuRef.current, menuBgRef.current]) {
        if (!el) continue
        el.style.width = `${w}px`
        el.style.height = `${Math.max(0, h)}px`
        el.style.transform = `translate(${x}px, ${y}px)`
        el.style.borderRadius = `${r}px`
        el.style.opacity = vis
      }
      if (menuRef.current) {
        menuRef.current.style.width = `${fullW}px`
        menuRef.current.style.transform = `translate(${cxm - fullW / 2}px, ${H + 16 + M.recoil.x * 0.04}px)`
        menuRef.current.style.visibility = p > 0.02 ? 'visible' : 'hidden'
      }
      if (M.open && p > LOOK.menu.itemsAt && !M.shown) {
        M.shown = true
        setMenuShown(true)
      }
      if (!M.open && M.shown) {
        M.shown = false
        setMenuShown(false)
      }
    }

    /* نقط الأقسام من آخر خانة البحث */
    st.dropClock = st.dropsOn ? st.dropClock + dt : 0
    const end = bodyX // RTL: آخر الخانة على الشمال
    st.drops.forEach((d, i) => {
      const out = st.dropsOn && st.dropClock >= LOOK.bud.wait + (i ? LOOK.bud.lead + (i - 1) * LOOK.bud.stagger : 0)
      moving = step(d, out ? 1 : 0, out ? SPRINGS.budOut : SPRINGS.budIn, dt) || moving
      const t = clamp(d.x, 0, 1.1)
      // مكان النقطة: على شمال الخانة، واحدة جنب التانية (8px)، والأولى بتطلع من طرف الخانة
      // 18px بين النقط: أوسع من مدى السيلان، فبتسيب بعض وهي بتتفرّد (زي المكتبة)
      const place = end - 18 - DROP / 2 - i * (DROP + 18)
      const from = i === 0 ? end + DROP * 0.2 : lerp(end - 18 - DROP / 2, place, 0.5)
      const grow = smooth(0, LOOK.bud.grown + i * LOOK.bud.grownStep, t)
      const size = DROP * lerp(LOOK.bud.seed, 1, grow) * (t > 0.01 ? 1 : 0)
      const x = lerp(from, place, d.x) - size / 2
      for (const el of [dropRefs.current[i], dropBtnRefs.current[i]]) {
        if (!el) continue
        el.style.width = `${size}px`
        el.style.height = `${size}px`
        el.style.transform = `translate(${x}px, ${H / 2 - size / 2}px)`
        el.style.opacity = t > 0.01 ? '1' : '0'
      }
    })
    return moving
  }, [])

  const wake = useCallback(() => {
    if (reducedMotion()) {
      // من غير حركة: كل زنبرك على هدفه على طول
      const st = S.current
      for (const s of [st.press, st.gx, st.gy, st.lens.travel, st.lo]) s.x = 0
      st.scale.x = 1
      st.menu.p.x = st.menu.open ? 1 : 0
      st.morph.w.x = st.morph.h.x = st.morph.calm.x = st.morph.on ? 1 : 0
      st.drops.forEach((d) => (d.x = st.dropsOn ? 1 : 0))
      const g = st.geo?.items[st.pickedKey]
      if (g) {
        st.lens.x.x = g.x
        st.lens.w.x = g.w
      }
      frame(0)
      return
    }
    animate(frame)
  }, [frame])

  useLayoutEffect(() => {
    S.current.pickedKey = picked
    measure()
    wake()
  }, [picked, measure, wake])

  useEffect(() => {
    const onResize = () => {
      measure()
      wake()
    }
    window.addEventListener('resize', onResize)
    document.fonts?.ready?.then(onResize)
    const t = window.setTimeout(onResize, 400)
    return () => {
      window.removeEventListener('resize', onResize)
      window.clearTimeout(t)
    }
  }, [measure, wake])

  /* ── القايمة ── */
  const openMenu = useCallback(
    (key) => {
      const st = S.current
      measure()
      const g = st.geo
      const a = g?.items[key] ?? { x: g.w - 120, w: 100, y: 0, h: g.h }
      st.menu.anchor = { x: a.x, w: a.w, h: a.h || g.h }
      setMenuKey(key)
      st.menu.open = true
      playGlassMorph(true)
      wake()
    },
    [measure, wake],
  )
  const closeMenu = useCallback(() => {
    const st = S.current
    if (!st.menu.open) return
    st.menu.open = false
    setMenuShown(false)
    playGlassMorph(false)
    wake()
    window.setTimeout(() => {
      if (!S.current.menu.open) setMenuKey(null)
    }, 420)
  }, [wake])

  // مقاس القايمة بعد ما محتواها يتحط
  useLayoutEffect(() => {
    const st = S.current
    if (!menuRef.current) return
    if (!st.geo) measure()
    if (!st.geo) return
    const rows = menuItems.length
    const h = menuRef.current.scrollHeight || (searching ? rows * 52 + 12 : rows * 56 + 12)
    st.menu.size = { w: searching ? Math.min(SEARCH_W, window.innerWidth - 24) : 272, h }
    if (searching) {
      st.menu.anchor = { x: (st.geo.w - Math.min(SEARCH_W, window.innerWidth - 24)) / 2, w: Math.min(SEARCH_W, window.innerWidth - 24), h: st.geo.h }
      st.menu.open = rows > 0
    }
    wake()
  }, [menuItems, searching, wake, measure])

  /* ── البحث ── */
  const openSearch = useCallback(() => {
    closeMenu()
    measure()
    S.current.morph.on = true
    setSearching(true)
    playGlassMorph(true)
    wake()
    window.setTimeout(() => inputRef.current?.focus(), 120)
  }, [closeMenu, measure, wake])

  const closeSearch = useCallback(() => {
    const st = S.current
    st.morph.on = false
    st.dropsOn = false
    st.menu.open = false
    setDropsOut(false)
    setSearching(false)
    setQuery('')
    playGlassMorph(false)
    wake()
  }, [wake])

  // الخانة فاضية ثانيتين: الأقسام بتطلع نقط (زي GlassSearch)
  useEffect(() => {
    if (!searching || query) {
      S.current.dropsOn = false
      setDropsOut(false)
      wake()
      return undefined
    }
    const t = window.setTimeout(() => {
      // النقط محتاجة مكان على شمال الخانة (مش على الموبايل)
      const g = S.current.geo
      if (!g || (g.vw - Math.min(SEARCH_W, g.vw - 24)) / 2 < 4 * (DROP + 18) + 16) return
      S.current.dropsOn = true
      setDropsOut(true)
      wake()
    }, 2000)
    return () => window.clearTimeout(t)
  }, [searching, query, wake])

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (S.current.morph.on) closeSearch()
        else openSearch()
      } else if (e.key === '/' && !typing && !S.current.morph.on) {
        e.preventDefault()
        openSearch()
      } else if (e.key === 'Escape') {
        if (S.current.morph.on) closeSearch()
        else closeMenu()
      }
    }
    const onAsk = (e) => {
      openSearch()
      setQuery(String(e.detail?.query ?? ''))
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('qz:search', onAsk)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('qz:search', onAsk)
    }
  }, [openSearch, closeSearch, closeMenu])

  // دوسة برا بتقفل القايمة أو البحث
  useEffect(() => {
    const onDown = (e) => {
      if (stageRef.current?.contains(e.target)) return
      if (S.current.morph.on) closeSearch()
      else closeMenu()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [closeMenu, closeSearch])

  useEffect(() => {
    closeMenu()
    if (S.current.morph.on) closeSearch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  /* ── الماوس على الجسم ── */
  const onMove = (e) => {
    const r = barRef.current?.getBoundingClientRect()
    if (!r) return
    S.current.px = e.clientX - r.left
    S.current.py = e.clientY - r.top
    wake()
  }
  const onDown = (e) => {
    S.current.down = true
    const r = barRef.current?.getBoundingClientRect()
    if (r && !reducedMotion()) {
      // نور الضغطة: بيطلع في ربع ثانية بارتداد خفيف وبينزل في نص ثانية وهو بيوسع
      const flash = document.createElement('span')
      flash.className = 'lq-flash'
      const reach = r.height * 1.65
      flash.style.left = `${e.clientX - r.left - reach}px`
      flash.style.top = `${e.clientY - r.top - reach}px`
      flash.style.width = flash.style.height = `${reach * 2}px`
      barRef.current.appendChild(flash)
      flash
        .animate(
          [
            { opacity: 0, transform: 'scale(0.7)' },
            { opacity: 1, transform: 'scale(1.04)', offset: 0.36 },
            { opacity: 0, transform: 'scale(1.8)' },
          ],
          { duration: (LOOK.light.rise + LOOK.light.fade) * 1000, easing: 'cubic-bezier(.2,.7,.3,1)' },
        )
        .finished.finally(() => flash.remove())
    }
    wake()
  }
  const onUp = () => {
    S.current.down = false
    wake()
  }

  const pickSection = (key) => {
    setPicked(key)
    playGlassTap()
  }

  const choose = (item) => {
    playGlassTap()
    if (searching) closeSearch()
    else closeMenu()
    if (item.video) cinema?.open?.(item.video)
    else if (item.to) navigate(item.to)
  }

  const labels = (forMag) =>
    NAV.map((item) => {
      const Icon = item.icon
      const isPicked = picked === item.key
      const common = {
        className: 'lq-item',
        'data-active': active === item.key ? 'true' : undefined,
        'data-picked': isPicked ? 'true' : undefined,
      }
      const inner = (
        <>
          <span className="qz-nicon lq-ico" data-motion={item.motion} aria-hidden="true">
            <GlassIcon icon={Icon} />
          </span>
          {forMag ? (
            <span>{item.label}</span>
          ) : (
            <span className="qz-roll" data-text={item.label}>
              <span>{item.label}</span>
            </span>
          )}
          {item.children && <ChevronDown aria-hidden="true" className="lq-chev" />}
        </>
      )
      if (forMag) return <span key={item.key} {...common}>{inner}</span>
      if (item.children) {
        return (
          <button
            key={item.key}
            type="button"
            ref={(el) => (itemRefs.current[item.key] = el)}
            {...common}
            aria-haspopup="menu"
            aria-expanded={menuKey === item.key}
            onClick={() => {
              if (menuKey === item.key && S.current.menu.open) closeMenu()
              else openMenu(item.key)
            }}
          >
            {inner}
          </button>
        )
      }
      return (
        <Link
          key={item.key}
          to={item.to}
          ref={(el) => (itemRefs.current[item.key] = el)}
          {...common}
          aria-current={active === item.key ? 'page' : undefined}
          onClick={() => pickSection(item.key)}
        >
          {inner}
        </Link>
      )
    })

  return (
    <header className="lq-nav" dir="rtl" data-tone={tone} data-lens={lens ? 'true' : undefined}>
      <svg className="lq-defs" aria-hidden="true" focusable="false">
        <defs>
          {/* انكسار حقيقي للي ورا الزجاج (كروم وإيدج): خريطة إزاحة بتتحسب لشكل الجسم */}
          <filter id="lq-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage ref={lensImgRef} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={LENS.scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          {/* «الرقبة السايلة»: بنطمّس الأشكال ونقصّها على حد، فأي شكلين قريبين يسيحوا على بعض */}
          <filter id="lq-goo" x="-20%" y="-20%" width="140%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b" />
            <feColorMatrix in="b" mode="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 26 -12" result="shape" />
            <feFlood className="lq-goo-fill" result="fill" />
            <feComposite in="fill" in2="shape" operator="in" result="body" />
            <feMorphology in="shape" operator="erode" radius="1.2" result="inner" />
            <feComposite in="shape" in2="inner" operator="out" result="rim" />
            <feFlood className="lq-goo-rim" result="rimc" />
            <feComposite in="rimc" in2="rim" operator="in" result="edge" />
            <feMerge>
              <feMergeNode in="body" />
              <feMergeNode in="edge" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div ref={stageRef} className="lq-stage" data-search={searching ? 'true' : undefined}>
        {/* زجاج: تمويه الخلفية تحت الجسم والقايمة */}
        <span ref={glassBgRef} className="lq-glass-bg" aria-hidden="true" />
        <span ref={menuBgRef} className="lq-menu-bg" aria-hidden="true" />
        {/* الأشكال السايلة: الجسم + القايمة + النقط */}
        <div className="lq-goo" aria-hidden="true">
          <span ref={blobBarRef} className="lq-blob" />
          <span ref={blobMenuRef} className="lq-blob lq-blob-menu" />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} ref={(el) => (dropRefs.current[i] = el)} className="lq-blob lq-drop" />
          ))}
        </div>
        <span ref={lightRef} className="lq-light" aria-hidden="true" />

        <nav
          ref={barRef}
          className="lq-bar"
          aria-label="التنقل الرئيسي"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') S.current.hover = true
            onMove(e)
          }}
          onPointerMove={onMove}
          onPointerLeave={() => {
            S.current.hover = false
            S.current.down = false
            wake()
          }}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div ref={rowRef} className="lq-row" inert={searching ? true : undefined}>
            <span ref={lensRef} className="lq-lens" aria-hidden="true" />
            <Link to="/" className="lq-brand" aria-label="قاسمز — الرئيسية" onClick={() => pickSection('/')}>
              <BrandLogo variant="glass" title="قاسمز" />
            </Link>
            <span className="lq-sep" aria-hidden="true" />
            <div className="lq-items">{labels(false)}</div>
            <button
              type="button"
              className="lq-item lq-mob"
              ref={(el) => (itemRefs.current.all = el)}
              aria-haspopup="menu"
              aria-expanded={menuKey === 'all'}
              onClick={() => (menuKey === 'all' && S.current.menu.open ? closeMenu() : openMenu('all'))}
            >
              <span className="lq-ico" aria-hidden="true">
                <GlassIcon icon={MenuIcon} />
              </span>
              <span>القائمة</span>
            </button>
            <span className="lq-sep" aria-hidden="true" />
            <button type="button" className="lq-search-btn" aria-label="بحث (Ctrl+K)" onClick={openSearch}>
              <span className="lq-ico" aria-hidden="true">
                <GlassIcon icon={Search} />
              </span>
              <span className="lq-search-word">بحث</span>
            </button>
            {/* الكلام بلون الاختيار تحت العدسة (ومتكبّر وهي ماشية) */}
            <div ref={magRef} className="lq-mag" aria-hidden="true">
              <span className="lq-brand lq-ghost">
                <BrandLogo variant="glass" title="" />
              </span>
              <span className="lq-sep lq-ghost" />
              <div className="lq-items">{labels(true)}</div>
            </div>
          </div>

          {/* خانة البحث جوه نفس الجسم */}
          {searching && (
            <div className="lq-field">
              <Search aria-hidden="true" className="lq-field-ico" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && results[0]) choose(results[0])
                }}
                placeholder="ابحث في الأقسام، الفيديوهات، المقالات..."
                aria-label="بحث في منصة قاسمز"
                autoComplete="off"
              />
              <button type="button" className="lq-field-close" aria-label="إغلاق البحث" onClick={closeSearch}>
                <X aria-hidden="true" />
              </button>
            </div>
          )}
        </nav>

        {/* النقط: كل نقطة قسم تدوّر فيه */}
        {searching && (
          <div className="lq-drop-row" data-out={dropsOut ? 'true' : undefined}>
            {['الفيديوهات', 'الفِردِكت', 'المقالات', 'الحكايات'].map((label, i) => {
              const Icon = [NAV[3].icon, NAV[1].icon, NAV[4].icon, NAV[2].icon][i]
              return (
                <button
                  key={label}
                  type="button"
                  className="lq-drop-btn"
                  ref={(el) => (dropBtnRefs.current[i] = el)}
                  aria-label={`دوّر في ${label}`}
                  onClick={() => setQuery(label === 'الفِردِكت' ? 'مراجعة' : label.replace('ال', ''))}
                >
                  <GlassIcon icon={Icon} />
                </button>
              )
            })}
          </div>
        )}

        {/* سويتش الألوان: دايرة زجاج لوحدها جنب الجسم */}
        <div ref={switchRef} className="lq-switch" data-hidden={searching ? 'true' : undefined}>
          <DaylightThemeSwitch theme={theme === 'gold' ? 'blue' : theme} onCycleTheme={cycleTheme} className="qz-theme-switch" />
          {toast && (
            <span key={toast.key} className="lq-toast" role="status">
              <i style={{ backgroundColor: toast.accent }} aria-hidden="true" />
              {toast.label}
            </span>
          )}
        </div>

        {/* القايمة / النتايج */}
        <div ref={menuRef} className="lq-menu" role="menu" data-shown={menuShown ? 'true' : undefined}>
          {menuItems.map((it, i) => {
            const Icon = it.icon
            return (
              <button
                key={`${it.to ?? it.title}-${i}`}
                type="button"
                role="menuitem"
                className="lq-menu-item"
                style={{ '--i': i }}
                onClick={() => choose(it)}
              >
                {Icon && (
                  <span className="qz-nicon" data-motion={it.motion} aria-hidden="true">
                    <GlassIcon icon={Icon} />
                  </span>
                )}
                <span className="lq-menu-text">
                  <b>{it.label ?? it.title}</b>
                  {(it.sub ?? '') && <small>{it.sub}</small>}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
