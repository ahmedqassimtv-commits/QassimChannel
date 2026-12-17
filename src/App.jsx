import { Component, Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import GlassBackground from './components/glass/GlassBackground.jsx'
import GlassNav from './components/nav/GlassNav.jsx'
import LiquidNav from './components/liquid/LiquidNav.jsx'
import LabBadge from './components/liquid/LabBadge.jsx'
import { useLabNav } from './components/liquid/labMode.js'
import { buildSearchIndex } from './components/nav/searchIndex.js'
import FloatingHost from './components/ai/FloatingHost.jsx'
import Footer from './components/layout/Footer.jsx'
import BackToTop from './components/ui/BackToTop.jsx'
import LiquidGlassFilters from './components/glass/LiquidGlassFilters.jsx'
import { CinemaProvider } from './components/qz/CinemaPlayer.jsx'
import { pageVariants, pageVariantsReduced } from './components/motion/Motion.jsx'
import { setLenis } from './lib/scroll.js'
import { playGlassTap } from './utils/glassSound.js'

import { useRouteMeta } from './lib/seo.js'

// استيراد مباشر للصفحات: كل الأقسام بتتحمّل مع أول زيارة، فالتنقّل بينها
// فوري. (التقسيم لملفات منفصلة كان بيأخّر أول تنقّل على النت البطيء من 2 لـ 6-8 ثواني.)
import Home from './pages/Home.jsx'
import Videos from './pages/Videos.jsx'
import Reviews from './pages/Reviews.jsx'
import Stories from './pages/Stories.jsx'
import Articles from './pages/Articles.jsx'
import ArticleView from './pages/ArticleView.jsx'
import OnAir from './pages/OnAir.jsx'
import AboutAhmed from './pages/AboutAhmed.jsx'
import Books from './pages/Books.jsx'
import IdeasCastle from './pages/IdeasCastle.jsx'
import NotFound from './pages/NotFound.jsx'

// صفحة تجربة مكتبة Liquid Glass: بتتحمّل لوحدها بس لما حد يفتحها، فمش بتزوّد
// حجم باقي الموقع ولا بتأثر على سرعة التنقّل.
const LiquidLab = lazy(() => import('./pages/LiquidLab.jsx'))
const LabNav = lazy(() => import('./pages/LabNav.jsx'))
const HomeLab = lazy(() => import('./pages/HomeLab.jsx'))
const V3Root = lazy(() => import('./pages/v3/V3Root.jsx'))
const V4Root = lazy(() => import('./pages/v4/V4Root.jsx'))
// الموقع الجديد (تجربة): له شِل خاص بيه وسكرول خاص بيه
const isV3Path = () => /^\/v[34](\/|$)/.test(window.location.pathname)

// الرئيسية: في وضع التجربة بتبقى الجديدة
function HomeRoute() {
  const lab = useLabNav()
  if (!lab) return <Home />
  return (
    <Suspense fallback={<div className="min-h-dvh" aria-hidden="true" />}>
      <HomeLab />
    </Suspense>
  )
}

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center" dir="rtl">
          <p className="qz-eyebrow">تنبيه</p>
          <h1 className="qz-h2 mt-3">حدث خطأ غير متوقع أثناء عرض الصفحة</h1>
          <button
            type="button"
            className="qz-btn mt-6"
            onClick={() => window.location.reload()}
          >
            إعادة تحميل الصفحة
          </button>
        </section>
      )
    }
    return this.props.children
  }
}

/* ══ الانتقال بين الصفحات ═════════════════════════════════════════════
   انتقال فوري وسلس بدون أي شاشة تحميل عند الدخول لقسم جديد:
   الصفحة القديمة تنسحب بخفة، التمرير يُضبط قبل ظهور الجديدة، والمشهد
   الحي في الخلفية يغيّر مزاجه في نفس اللحظة. */
function AnimatedRoutes() {
  const location = useLocation()
  const reduce = useReducedMotion()
  const pendingHash = useRef(null)
  const pendingY = useRef(0)
  pendingHash.current = location.hash
  pendingY.current = location.state?.resumeScroll ?? 0

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  const settleScroll = useCallback(() => {
    const hash = pendingHash.current
    let target = null
    if (hash) {
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)))
      } catch {
        target = document.getElementById(hash.slice(1))
      }
    }
    const lenis = window.__qzLenis
    if (target) {
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true, offset: -100 })
      else target.scrollIntoView()
      return
    }
    if (lenis) lenis.scrollTo(pendingY.current, { immediate: true, force: true })
    window.scrollTo(0, pendingY.current)
  }, [])

  useRouteMeta(location.pathname)

  const variants = reduce ? pageVariantsReduced : pageVariants
  const pageKey = location.pathname.startsWith('/videos')
    ? '/videos'
    : location.pathname.startsWith('/verdict')
      ? '/verdict'
      : location.pathname

  const prevKey = useRef(pageKey)
  useEffect(() => {
    if (prevKey.current === pageKey && location.hash) requestAnimationFrame(settleScroll)
    prevKey.current = pageKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={settleScroll}>
      <motion.div key={pageKey} variants={variants} initial="initial" animate="enter" exit="exit">
        <Routes location={location}>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/videos/shorts" element={<Videos shorts />} />
          <Route path="/verdict/movies" element={<Reviews defaultTab="فيلم" />} />
          <Route path="/verdict/series" element={<Reviews defaultTab="مسلسل" />} />
          <Route path="/reviews" element={<Navigate to="/verdict/movies" replace />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:slug" element={<ArticleView />} />
          <Route path="/ideas" element={<IdeasCastle />} />
          <Route path="/masaha/ideas" element={<IdeasCastle />} />
          <Route path="/masaha/on-air" element={<OnAir />} />
          <Route path="/masaha/books" element={<Books />} />
          <Route path="/masaha/ahmed" element={<AboutAhmed />} />
          <Route path="/masaha/about" element={<Navigate to="/masaha/ahmed" replace />} />
          <Route path="/on-air" element={<Navigate to="/masaha/on-air" replace />} />
          <Route path="/about" element={<Navigate to="/masaha/ahmed" replace />} />
          <Route path="/ahmed" element={<Navigate to="/masaha/ahmed" replace />} />
          <Route
            path="/lab"
            element={
              <Suspense fallback={<div className="min-h-dvh" aria-hidden="true" />}>
                <LiquidLab />
              </Suspense>
            }
          />
          <Route
            path="/lab/nav"
            element={
              <Suspense fallback={<div className="min-h-dvh" aria-hidden="true" />}>
                <LabNav />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function V3Shell() {
  const { pathname } = useLocation()
  useRouteMeta(pathname)
  return (
    <Routes>
      <Route path="/v4/*" element={<V4Root />} />
      <Route path="*" element={<V3Root />} />
    </Routes>
  )
}

function AppShell({ lenisRef }) {
  const { pathname } = useLocation()
  // الرئيسية بعرض الشاشة كله (شاشة الفيديو بتكبر لحد الحواف)، والأقسام جواها ليها عرضها
  const isHome = pathname === '/'
  // وضع التجربة (/lab/nav): النافبار السائل المكتوب من الصفر على الموقع كله
  const labNav = useLabNav()
  const searchIndex = useMemo(buildSearchIndex, [])
  const isImmersive =
    pathname === '/masaha/ahmed' ||
    pathname === '/masaha/on-air' ||
    pathname === '/lab' ||
    pathname.startsWith('/verdict') ||
    pathname.startsWith('/stories') ||
    pathname.startsWith('/ideas') ||
    pathname.startsWith('/masaha/ideas')

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[color:var(--qz-ink)] text-[color:var(--qz-text)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[color:var(--qz-mint)] focus:px-5 focus:py-3 focus:text-[color:var(--qz-ink)]"
      >
        انتقل للمحتوى
      </a>
      <LiquidGlassFilters />
      <GlassBackground />
      {labNav ? (
        <>
          <LiquidNav searchIndex={searchIndex} />
          <LabBadge />
        </>
      ) : (
        <GlassNav />
      )}
      <main
        id="main"
        className={
          isImmersive
            ? 'qz-main qz-main-immersive relative z-10 min-h-dvh w-full'
            : isHome
              ? 'qz-main relative z-10 w-full pb-20'
              : 'qz-main relative z-10 mx-auto min-h-[80vh] w-full max-w-[1320px] px-[var(--qz-page-x)] pb-20 pt-28 lg:pt-32'
        }
      >
        <RouteErrorBoundary resetKey={pathname}>
          <AnimatedRoutes />
        </RouteErrorBoundary>
      </main>
      {!isImmersive && <Footer />}
      <FloatingHost />
      {!isImmersive && (
        <div className="hidden lg:block">
          <BackToTop lenisRef={lenisRef} />
        </div>
      )}
    </div>
  )
}

export default function App() {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    if (isV3Path()) return undefined
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true })
    lenisRef.current = lenis
    window.__qzLenis = lenis
    setLenis(lenis)
    let rafId
    const raf = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
      window.__qzLenis = null
      setLenis(null)
    }
  }, [])

  // المؤثر الصوتي الزجاجي على أزرار المحتوى
  useEffect(() => {
    const handleGlobalClick = (e) => {
      const btn = e.target instanceof Element ? e.target.closest('main button, main [role="button"]') : null
      if (btn && !btn.closest('[data-qz-silent]')) playGlassTap()
    }
    document.addEventListener('click', handleGlobalClick)
    return () => document.removeEventListener('click', handleGlobalClick)
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CinemaProvider>
        {isV3Path() ? (
          <Suspense fallback={<div className="min-h-dvh" aria-hidden="true" />}>
            <V3Shell />
          </Suspense>
        ) : (
          <AppShell lenisRef={lenisRef} />
        )}
      </CinemaProvider>
    </BrowserRouter>
  )
}
