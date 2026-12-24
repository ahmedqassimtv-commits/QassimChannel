import { useEffect } from 'react'
import { PALETTE4, SEL } from './sections.js'

/* ══ حركات EffectDraft (smooth.js + common.js) جوه صفحة React ════════════
   نفس الكود بالظبط، بس بيشتغل جوه root (الصفحة) ومعاه تنظيف لما الصفحة
   تتقفل. كل عنصر بياخد دخلته أول ما يظهر:
   - عناوين الأقسام h2: شريط بلون المكان بيكشف كل سطر.
   - عناوين الصفحات h1: كشف بيضاوي.
   - الكلام الصغير (kicker) بيرسم خط وبعدين الكلام، الفقرات بتطلع من ضباب،
     الأزرار ورا بعض، الكروت بتطلع وتكبر، الصفوف بتيجي من ناحية القراية،
     الصور بتتفتح من شق.
   - صور الشاشات بتميل ناحية الماوس، والبلاطات بتميل ورمزها بيطفو، والكروت
     بتنوّر بلونها مكان الماوس.
   - الأرقام بتعدّ، وألوان التحديد بتلف على عنصر بعد عنصر. */

const SELQ = 'h1,h2,h3,h4,p,li,td,th,label,button,a,summary,figcaption,blockquote,dt,dd,input,textarea,select'

export function useEdMotion(rootRef, key) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = matchMedia('(pointer: coarse)').matches
    const $$ = (s, r = root) => [...r.querySelectorAll(s)]
    const offs = []
    const on = (t, n, f, o) => {
      t.addEventListener(n, f, o)
      offs.push(() => t.removeEventListener(n, f, o))
    }

    // ألوان التحديد
    let selAt = [...location.pathname].reduce((n, c) => n + c.charCodeAt(0), 0) % SEL.length
    const paintSel = (r) => {
      const els = r.matches?.(SELQ) ? [r, ...r.querySelectorAll(SELQ)] : [...(r.querySelectorAll?.(SELQ) || [])]
      for (const el of els) {
        if (el.style.getPropertyValue('--sel')) continue
        const [bg, ink] = SEL[selAt++ % SEL.length]
        el.style.setProperty('--sel', bg)
        el.style.setProperty('--sel-ink', ink)
      }
    }
    paintSel(root)

    // الأقسام بتلف على ألوان الأقسام (في الصفحات العامة بس)
    $$(':scope > section').forEach((sec) => sec.style.setProperty('--mc', '#e8c96a'))

    // العدّ
    const cnt = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          cnt.unobserve(e.target)
          const to = +e.target.dataset.count
          if (still || to < 3) return
          const t0 = performance.now()
          const step = (t) => {
            const n = Math.round(to * Math.max(0, Math.min(1, (t - t0) / 1200)) ** 0.6)
            e.target.textContent = n
            if (n < to) requestAnimationFrame(step)
          }
          requestAnimationFrame(step)
        }),
      { threshold: 0.6 },
    )
    $$('[data-count]').forEach((el) => cnt.observe(el))

    if (still) {
      $$('.reveal').forEach((el) => el.classList.add('in'))
      return () => {
        cnt.disconnect()
        offs.forEach((f) => f())
      }
    }

    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            seen.unobserve(e.target)
          }
        }),
      { threshold: 0, rootMargin: '0px 0px -6% 0px' },
    )
    const mark = (el, cls, d) => {
      if (el.closest('.hero')) return
      if (!el.dataset.fx) {
        el.dataset.fx = 1
        el.classList.remove('reveal')
        el.classList.add(cls)
        if (d != null) el.style.setProperty('--d', d + 'ms')
      }
      if (!el.classList.contains('in')) seen.observe(el)
    }
    const group = (sel, cls, step = 70) => {
      const byParent = new Map()
      $$(sel).forEach((el) => {
        const k = el.parentElement
        byParent.set(k, (byParent.get(k) || 0) + 1)
        mark(el, cls, ((byParent.get(k) - 1) % 8) * step)
      })
    }
    const timers = new Set()
    const esc = (w) => w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
    const wordsOf = (h) => {
      const words = []
      h.textContent
        .trim()
        .split(/\s+/)
        .forEach((w) => {
          const l = /[A-Za-z0-9]/.test(w)
          const prev = words[words.length - 1]
          if (l && prev && /[A-Za-z0-9.،,]$/.test(prev)) words[words.length - 1] += ' ' + w
          else words.push(w)
        })
      return words
    }
    const linesOf = (h) => {
      h.innerHTML = wordsOf(h)
        .map((w) => `<span class="mw">${esc(w)}</span>`)
        .join(' ')
      const lines = []
      let top = null
      h.querySelectorAll('.mw').forEach((sp) => {
        const t = Math.round(sp.offsetTop)
        if (t !== top) {
          lines.push([])
          top = t
        }
        lines[lines.length - 1].push(sp.textContent)
      })
      return lines.map((l) => l.join(' '))
    }
    const textMotion = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          textMotion.unobserve(e.target)
          const h = e.target
          const plain = h.dataset.plain
          const lines = linesOf(h)
          if (h.dataset.motion === 'sweep') h.innerHTML = lines.map((l, i) => `<span class="sl" style="--d:${i * 150}ms">${esc(l)}<i class="bar" aria-hidden="true"></i></span>`).join('')
          else h.innerHTML = lines.map((l, i) => `<span class="ol" style="--d:${i * 150}ms"><span>${esc(l)}</span></span>`).join('')
          h.classList.remove('wait')
          requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('go')))
          const t = setTimeout(() => {
            h.textContent = plain
            h.classList.remove('go')
          }, lines.length * 150 + 1700)
          timers.add(t)
        }),
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    )
    const ready = document.fonts ? document.fonts.ready : Promise.resolve()
    let wipeN = 0
    const apply = () => {
      $$('main h2, .phero h1').forEach((h) => {
        if (h.closest('.hero, .dlg, dialog, .qz-lib') || h.dataset.fx || h.children.length) return
        h.dataset.fx = 1
        h.classList.remove('reveal')
        h.dataset.plain = h.textContent.trim()
        h.dataset.motion = h.tagName === 'H2' ? 'sweep' : 'oval'
        h.classList.add('tm', 'wait')
        if (getComputedStyle(h).textAlign === 'center') h.classList.add('mid')
        ready.then(() => textMotion.observe(h))
      })
      $$('.kicker').forEach((k) => {
        k.classList.add('fx-kick')
        mark(k, 'fx')
      })
      $$('.lead, .tagline, .crumbs, .note, .strip > p, .foot .base, .res').forEach((el) => mark(el, 'fx', 120))
      // الافتتاحية ظاهرة من أول الشاشة: الـ observer لوحده ساعات بيتأخر أو ما بيتناداش،
      // فالجملة التعريفية كانت بتفضل شفافة وشكلها مقصوص.
      $$('.phero .kicker, .phero .lead, .phero .crumbs').forEach((el) => {
        el.classList.add('in')
        seen.unobserve(el)
      })
      group('.row > .btn, .row > a, .more, .filters button, .gnav button, .wl .row', 'fx-btn', 60)
      group('.cards3 > div, .cards4 > div, .feat > div, .facts > div', 'fx-rule', 90)
      group('.plans .plan, .plan, .pipe > div, .layers > div, .box, .foot .cols > div', 'fx-card', 70)
      group('.compare tr, .req tr, .rows .row', 'fx-row', 45)
      $$('.ahero .tile, .suite .mark, .phero .mark').forEach((el) => mark(el, 'fx-pop'))
      $$('.engine .shot, .splash > img, .stage, .shot, .big-icon, .gallery > figure, .spec, .wl, .prompt, .gens').forEach((el) => {
        if (el.closest('.gallery') && !el.parentElement.classList.contains('gallery')) return
        if (el.dataset.fx) return
        el.dataset.fx = 1
        el.classList.remove('reveal')
        el.classList.add('wipe')
        el.style.setProperty('--sw', PALETTE4[wipeN++ % PALETTE4.length])
        seen.observe(el)
      })
      $$('.reveal').forEach((el) => seen.observe(el))
      $$('.apps .app').forEach((el, i) => {
        if (el.dataset.fxa) return
        el.dataset.fxa = 1
        el.style.setProperty('--d', `${(i % 8) * 60}ms`)
        seen.observe(el)
      })
      $$('.marq').forEach((el, i) => {
        if (el.dataset.fx) return
        el.dataset.fx = 1
        el.classList.add('fx-chips')
        el.querySelectorAll('.chip-app').forEach((c, j) => c.style.setProperty('--d', `${i * 140 + (j % 10) * 75}ms`))
        seen.observe(el)
      })
    }
    apply()
    const wakeVisible = () => {
      $$(
        '.fx:not(.in), .reveal:not(.in), .wipe:not(.in), .fx-btn:not(.in), .fx-card:not(.in), .fx-row:not(.in), .fx-rule:not(.in), .fx-pop:not(.in)',
      ).forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom > 0 && r.top < innerHeight) el.classList.add('in')
      })
    }
    requestAnimationFrame(() => requestAnimationFrame(wakeVisible))
    timers.add(setTimeout(wakeVisible, 480))
    let queued = false
    const mo = new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.classList?.contains('mw') && !n.classList?.contains('sl') && !n.classList?.contains('ol')) paintSel(n)
      if (!queued) {
        queued = true
        requestAnimationFrame(() => {
          queued = false
          apply()
        })
      }
    })
    mo.observe(root, { childList: true, subtree: true })

    // بارالاكس خفيف على أي حاجة عليها data-speed
    const drift = () => {
      for (const el of $$('[data-speed]')) {
        const r = el.getBoundingClientRect()
        const mid = r.top + r.height / 2 - innerHeight / 2
        el.style.translate = `0 ${(-mid * +el.dataset.speed).toFixed(1)}px`
      }
    }
    on(window, 'scroll', () => requestAnimationFrame(drift), { passive: true })
    drift()

    // صور الشاشات بتميل ناحية الماوس (2.5D)، وعلى الموبايل مع السكرول
    let mx = 0
    let my = 0
    let ex = 0
    let ey = 0
    let raf = 0
    const lean = () => {
      raf = 0
      ex += (mx - ex) * 0.08
      ey += (my - ey) * 0.08
      for (const s of $$('.shot')) {
        s.classList.add('lean')
        const r = s.getBoundingClientRect()
        if (r.bottom < 0 || r.top > innerHeight) continue
        const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight))
        s.style.setProperty('--ry', (touch ? 0 : ex * 4.3).toFixed(2) + 'deg')
        s.style.setProperty('--rx', (touch ? k * 7 : -ey * 4.3 * (1 - Math.abs(k))).toFixed(2) + 'deg')
      }
      if (!touch && (Math.abs(mx - ex) > 0.002 || Math.abs(my - ey) > 0.002)) raf = requestAnimationFrame(lean)
    }
    if (touch) on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(lean) }, { passive: true })
    else
      on(
        window,
        'pointermove',
        (e) => {
          mx = (e.clientX / innerWidth) * 2 - 1
          my = (e.clientY / innerHeight) * 2 - 1
          if (!raf) raf = requestAnimationFrame(lean)
        },
        { passive: true },
      )
    lean()

    if (!touch) {
      // البلاطات بتميل ورمزها بيطفو فوقها
      const reset = (h) => {
        const t = h.querySelector('.tile')
        h.classList.remove('lean-on')
        if (t) ['--trx', '--try', '--tl', '--gx', '--gy'].forEach((v) => t.style.removeProperty(v))
      }
      on(
        root,
        'pointermove',
        (e) => {
          const h = e.target.closest?.('.app, .chip-app')
          if (h) {
            const t = h.querySelector('.tile')
            if (t) {
              const r = t.getBoundingClientRect()
              const hr = h.getBoundingClientRect()
              const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (hr.width / 2)))
              const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (hr.height / 2)))
              h.classList.add('lean-on')
              t.style.setProperty('--try', (x * 16).toFixed(2) + 'deg')
              t.style.setProperty('--trx', (-y * 16).toFixed(2) + 'deg')
              t.style.setProperty('--tl', '-3px')
              t.style.setProperty('--gx', (x * 70).toFixed(1) + 'px')
              t.style.setProperty('--gy', (y * 70).toFixed(1) + 'px')
            }
          }
          // الكروت بتنوّر بلونها مكان الماوس وبتميل ناحيته
          const c = e.target.closest?.('.app')
          if (c) {
            const r = c.getBoundingClientRect()
            const x = (e.clientX - r.left) / r.width
            const y = (e.clientY - r.top) / r.height
            c.style.setProperty('--mx', x * 100 + '%')
            c.style.setProperty('--my', y * 100 + '%')
            c.classList.add('tilt')
            c.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - 0.5) * 9).toFixed(2)}deg) translateY(-4px)`
          }
        },
        { passive: true },
      )
      on(root, 'pointerout', (e) => {
        const h = e.target.closest?.('.app, .chip-app')
        if (h && !h.contains(e.relatedTarget)) reset(h)
        const c = e.target.closest?.('.app')
        if (c && !c.contains(e.relatedTarget)) {
          c.style.transform = ''
          c.classList.remove('tilt')
        }
      })
    }

    return () => {
      cnt.disconnect()
      seen.disconnect()
      textMotion.disconnect()
      mo.disconnect()
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      offs.forEach((f) => f())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
