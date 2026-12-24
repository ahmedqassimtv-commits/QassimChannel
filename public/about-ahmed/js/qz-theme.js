/* ══════════════════════════════════════════════════════════════════════
   QASSIMZ THEME BRIDGE — صفحة «عن أحمد»
   يقرأ ثيم قاسمز الحالي (green | red | gold) ويضبط ألوان المشاهد والخطوط
   قبل تشغيل qassimz-engine.js، ويوجه الزيارات المباشرة نحو /masaha/ahmed.
   ══════════════════════════════════════════════════════════════════════ */
;(function () {
  try {
    var host = window.location.hostname
    if (
      (host === 'qassimz.com' || host === 'www.qassimz.com') &&
      window.top === window.self
    ) {
      window.location.replace('/masaha/ahmed')
      return
    }
  } catch (_) {}

  if (
    'ontouchstart' in window ||
    (window.DocumentTouch && document instanceof window.DocumentTouch)
  ) {
    document.documentElement.classList.add('qz-touch')
  }

  var STORAGE_KEY = 'qassimz:theme'
  var VALID_THEMES = { green: true, red: true, gold: true }

  var PALETTES = {
    green: {
      glMap: {
        black: '#031415',
        'dark-green': '#051f20',
        'dark-green-tint-1': '#0b2b26',
        'dark-green-tint-1-low': '#c2e2cc',
        white: '#eef8f0',
        lime: '#8ef0d2',
      },
      headScene: {
        COLOR_OUTLINE: '#8eb69b',
        COLOR_FOREGROUND: '#8ef0d2',
        COLOR_BACKGROUND: '#eef8f0',
        COLOR_CURSOR_FOREGROUND: '#8eb69b',
        COLOR_CURSOR_BACKGROUND: '#daf1de',
        COLOR_CURSOR_OUTLINE: '#daf1de',
        COLOR_FILTER: '#235347',
      },
      backgroundScene: {
        COLOR_BACKGROUND: '#051f20',
        COLOR_FOREGROUND: '#0b2b26',
        COLOR_CURSOR_BACKGROUND: '#5ec9a8',
        COLOR_CURSOR_FOREGROUND: '#8ef0d2',
      },
      carouselScene: {
        TEXT_TOP: 'QASSIMZ STUDIO AHMED QASSIM',
        TEXT_BOTTOM: 'A SPACE FOR THE IMAGE AND THE STORY BEHIND IT',
        COLOR_TOP: '#8ef0d2',
        COLOR_BOTTOM: '#daf1de',
      },
    },
    red: {
      glMap: {
        black: '#120604',
        'dark-green': '#1a0a07',
        'dark-green-tint-1': '#261009',
        'dark-green-tint-1-low': '#f3ce9d',
        white: '#fff4e3',
        lime: '#ffa046',
      },
      headScene: {
        COLOR_OUTLINE: '#d9a773',
        COLOR_FOREGROUND: '#ffa046',
        COLOR_BACKGROUND: '#fff4e3',
        COLOR_CURSOR_FOREGROUND: '#e2ac72',
        COLOR_CURSOR_BACKGROUND: '#ffe7c2',
        COLOR_CURSOR_OUTLINE: '#ffe7c2',
        COLOR_FILTER: '#8a2a12',
      },
      backgroundScene: {
        COLOR_BACKGROUND: '#1a0a07',
        COLOR_FOREGROUND: '#261009',
        COLOR_CURSOR_BACKGROUND: '#f2672b',
        COLOR_CURSOR_FOREGROUND: '#ffa046',
      },
      carouselScene: {
        TEXT_TOP: 'QASSIMZ STUDIO AHMED QASSIM',
        TEXT_BOTTOM: 'A SPACE FOR THE IMAGE AND THE STORY BEHIND IT',
        COLOR_TOP: '#ffa046',
        COLOR_BOTTOM: '#ffe7c2',
      },
    },
    gold: {
      glMap: {
        black: '#0e0b04',
        'dark-green': '#1a1408',
        'dark-green-tint-1': '#2a1f0e',
        'dark-green-tint-1-low': '#e4ce99',
        white: '#fff8e8',
        lime: '#e8c96a',
      },
      headScene: {
        COLOR_OUTLINE: '#c9a54e',
        COLOR_FOREGROUND: '#e8c96a',
        COLOR_BACKGROUND: '#fff8e8',
        COLOR_CURSOR_FOREGROUND: '#d4b76a',
        COLOR_CURSOR_BACKGROUND: '#f5e6c0',
        COLOR_CURSOR_OUTLINE: '#f5e6c0',
        COLOR_FILTER: '#8a6d3b',
      },
      backgroundScene: {
        COLOR_BACKGROUND: '#1a1408',
        COLOR_FOREGROUND: '#2a1f0e',
        COLOR_CURSOR_BACKGROUND: '#c9a54e',
        COLOR_CURSOR_FOREGROUND: '#e8c96a',
      },
      carouselScene: {
        TEXT_TOP: 'QASSIMZ STUDIO AHMED QASSIM',
        TEXT_BOTTOM: 'A SPACE FOR THE IMAGE AND THE STORY BEHIND IT',
        COLOR_TOP: '#e8c96a',
        COLOR_BOTTOM: '#f5e6c0',
      },
    },
  }

  function normalizeTheme(value) {
    return VALID_THEMES[value] ? value : 'green'
  }

  function detectInitialTheme() {
    try {
      var qs = new URLSearchParams(window.location.search).get('theme')
      if (VALID_THEMES[qs]) return qs
    } catch (_) {}
    try {
      if (window.parent && window.parent !== window) {
        var parentTheme = window.parent.document.documentElement.dataset.theme
        if (VALID_THEMES[parentTheme]) return parentTheme
      }
    } catch (_) {}
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY)
      if (VALID_THEMES[saved]) return saved
    } catch (_) {}
    return 'green'
  }

  var currentTheme = detectInitialTheme()
  var switchTimer = 0

  function applyTheme(next, animate) {
    var theme = normalizeTheme(next)
    currentTheme = theme
    var pal = PALETTES[theme]
    var root = document.documentElement

    if (animate) {
      root.classList.add('qz-theme-switching')
      window.clearTimeout(switchTimer)
      switchTimer = window.setTimeout(function () {
        root.classList.remove('qz-theme-switching')
      }, 550)
    }

    root.dataset.qzTheme = theme
    window.__qzPalette = pal
    window.__qzGLColors = pal.glMap

    if (window.qassimzGL && typeof window.qassimzGL.applyPalette === 'function') {
      window.qassimzGL.applyPalette(pal)
    }
  }

  // تهيئة فورية قبل تحميل محرك WebGL حتى تبدأ المشاهد بالثيم الصحيح
  applyTheme(currentTheme, false)

  // استقبال تغييرات الثيم الحية من تطبيق قاسمز الأب
  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin) return
    var data = event.data
    if (data && data.type === 'qz-theme' && VALID_THEMES[data.theme]) {
      applyTheme(data.theme, true)
    }
  })

  // احتياطي: التزامن عبر localStorage إذا تغيّر الثيم من نفس الأصل
  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY && VALID_THEMES[event.newValue]) {
      applyTheme(event.newValue, true)
    }
  })

  // توجيه الروابط الداخلية لقاسمز عبر تطبيق الأب بدل كسر الـ iframe
  document.addEventListener(
    'click',
    function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a[href]') : null
      if (!link) return
      var href = link.getAttribute('href') || ''
      if (href === '#') return
      if (href.charAt(0) === '/' && href.indexOf('//') !== 0) {
        event.preventDefault()
        event.stopPropagation()
        if (window.parent && window.parent !== window) {
          try {
            window.parent.postMessage({ type: 'qz-navigate', to: href }, window.location.origin)
            return
          } catch (_) {}
        }
        window.location.href = href
      }
    },
    true,
  )

  // ── حركات توقيع «أحمد» مع السكرول + حركة تمرير نصوص الروابط العربية ──
  function initSignatureAnimations() {
    var sigs = document.querySelectorAll('svg.qz-sig-draw')
    if (!sigs.length) return
    var reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    var scrollSigs = []

    sigs.forEach(function (svg) {
      var paths = Array.prototype.slice.call(svg.querySelectorAll('path.qz-sig-p'))
      var meta = paths.map(function (p) {
        var len = 0
        try {
          len = p.getTotalLength()
        } catch (_) {
          len = 220
        }
        if (reduced && svg.getAttribute('data-qz-sig') !== 'scroll') {
          p.style.strokeDasharray = 'none'
          p.style.strokeDashoffset = '0'
        } else {
          p.style.strokeDasharray = len + ' ' + len
          p.style.strokeDashoffset = String(len)
        }
        return { el: p, len: len }
      })
      svg.classList.add('is-ready')

      var mode = svg.getAttribute('data-qz-sig')
      if (mode === 'scroll') {
        scrollSigs.push({ svg: svg, meta: meta, reduced: reduced })
        return
      }
      if (reduced) return
      if (mode === 'play') {
        var playDraw = function (draw) {
          meta.forEach(function (item, idx) {
            item.el.style.transition = draw
              ? 'stroke-dashoffset ' +
                (idx === 2 ? '0.95s' : '0.42s') +
                ' cubic-bezier(0.65, 0.05, 0, 1) ' +
                (idx * 0.16) +
                's'
              : 'stroke-dashoffset 0.25s ease'
            item.el.style.strokeDashoffset = draw ? '0' : String(item.len)
          })
        }
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (entry) {
                playDraw(entry.isIntersecting)
              })
            },
            { threshold: 0.2 },
          )
          io.observe(svg)
        } else {
          playDraw(true)
        }
      }
    })

    if (scrollSigs.length) {
      var currentProg = 0
      var targetProg = 0
      var rafId = 0

      var calcTarget = function () {
        // صورة الافتتاح لازم تفضل نضيفة. التوقيع هنا كان بيتقطع على الوش.
        targetProg = 0
      }

      var applyProg = function (p) {
        scrollSigs.forEach(function (entry) {
          entry.svg.classList.toggle('is-drawing', p > 0.012)
          if (entry.reduced) {
            entry.meta.forEach(function (m) {
              m.el.style.strokeDasharray = p > 0.012 ? 'none' : m.len + ' ' + m.len
              m.el.style.strokeDashoffset = p > 0.012 ? '0' : String(m.len)
            })
            return
          }
          var total = entry.meta.reduce(function (acc, m) {
            return acc + m.len
          }, 0)
          var drawn = p * total
          var cursor = 0
          entry.meta.forEach(function (m) {
            var local = Math.max(0, Math.min(m.len, drawn - cursor))
            m.el.style.strokeDashoffset = String(m.len - local)
            cursor += m.len
          })
        })
      }

      var step = function () {
        rafId = 0
        var diff = targetProg - currentProg
        if (Math.abs(diff) < 0.0008) {
          currentProg = targetProg
          applyProg(currentProg)
          return
        }
        currentProg += diff * 0.22
        applyProg(currentProg)
        rafId = window.requestAnimationFrame(step)
      }

      var onScroll = function () {
        calcTarget()
        if (!rafId) rafId = window.requestAnimationFrame(step)
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
      calcTarget()
      currentProg = targetProg
      applyProg(currentProg)
    }
  }

  function initArabicHoverLinks() {
    var links = document.querySelectorAll('[data-anim="text-hover"]')
    links.forEach(function (link) {
      if (link.dataset.qzRollReady === '1') return
      var labelEl = link.querySelector('.btn-text')
      if (!labelEl) return
      var raw = (labelEl.textContent || '').replace(/\s+/g, ' ').trim()
      if (!raw) return
      link.dataset.qzRollReady = '1'
      labelEl.removeAttribute('split-text')
      labelEl.innerHTML =
        '<span class="qz-roll">' +
        '<span class="qz-roll-a"></span>' +
        '<span class="qz-roll-b" aria-hidden="true"></span>' +
        '</span>'
      labelEl.querySelector('.qz-roll-a').textContent = raw
      labelEl.querySelector('.qz-roll-b').textContent = raw
    })
  }

  function bootCustomMotion() {
    if (document.body && document.body.hasAttribute('data-edit')) {
      document.body.removeAttribute('data-edit')
    }
    initArabicHoverLinks()
    initSignatureAnimations()
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCustomMotion)
  } else {
    bootCustomMotion()
  }
})()
