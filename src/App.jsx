import { Component, Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Lenis from 'lenis'
import EdNav from './ed/EdNav.jsx'
import EdFooter from './ed/EdFooter.jsx'
import SiteField from './ed/SiteField.jsx'
import EdHome from './ed/EdHome.jsx'
import { EdArticle, EdArticles, EdBooks, EdOnAir, EdStories, EdVideos } from './ed/EdPages.jsx'
import EdIdeas from './ed/EdIdeas.jsx'
import './ed/ed-base.css'
import './ed/ed-qz.css'
import { useLabNav } from './components/liquid/labMode.js'
import { buildSearchIndex } from './components/nav/searchIndex.js'
import QzAssistant from './components/ai/QzAssistant.jsx'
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
import NotFound from './pages/NotFound.jsx'

// صفحة تجربة مكتبة Liquid Glass: بتتحمّل لوحدها بس لما حد يفتحها، فمش بتزوّد
// حجم باقي الموقع ولا بتأثر على سرعة التنقّل.
const LiquidLab = lazy(() => import('./pages/LiquidLab.jsx'))
const LabNav = lazy(() => import('./pages/LabNav.jsx'))
const HomeLab = lazy(() => import('./pages/HomeLab.jsx'))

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
          <Route path="/" element={<EdHome />} />
          <Route path="/videos" element={<EdVideos />} />
          <Route path="/videos/shorts" element={<EdVideos shorts />} />
          <Route path="/verdict/movies" element={<Reviews defaultTab="فيلم" />} />
          <Route path="/verdict/series" element={<Reviews defaultTab="مسلسل" />} />
          <Route path="/reviews" element={<Navigate to="/verdict/movies" replace />} />
          <Route path="/stories" element={<EdStories />} />
          <Route path="/articles" element={<EdArticles />} />
          <Route path="/articles/:slug" element={<EdArticle />} />
          <Route path="/ideas" element={<EdIdeas />} />
          <Route path="/masaha/ideas" element={<EdIdeas />} />
          <Route path="/masaha/on-air" element={<EdOnAir />} />
          <Route path="/masaha/books" element={<EdBooks />} />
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

function AppShell({ lenisRef }) {
  const { pathname } = useLocation()
  // صفحات نظام EffectDraft: بعرض الشاشة، ومعاها فوتر EffectDraft
  const isEd =
    pathname === '/' ||
    pathname.startsWith('/videos') ||
    pathname.startsWith('/stories') ||
    pathname.startsWith('/articles') ||
    pathname === '/masaha/on-air' ||
    pathname === '/masaha/books' ||
    pathname.startsWith('/ideas') ||
    pathname === '/masaha/ideas'
  const isImmersive =
    isEd ||
    pathname === '/masaha/ahmed' ||
    pathname === '/masaha/on-air' ||
    pathname === '/lab' ||
    pathname.startsWith('/verdict') ||
    pathname.startsWith('/stories') ||
    pathname.startsWith('/ideas') ||
    pathname.startsWith('/masaha/ideas')

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090b] text-[color:var(--qz-text)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[color:var(--qz-mint)] focus:px-5 focus:py-3 focus:text-[color:var(--qz-ink)]"
      >
        انتقل للمحتوى
      </a>
      <LiquidGlassFilters />
      {isEd && <SiteField />}
      {/* نافبار EffectDraft على كل الصفحات */}
      <EdNav />
      <main
        id="main"
        className={
          isImmersive
            ? 'qz-main qz-main-immersive relative z-10 min-h-dvh w-full'
            : 'qz-main relative z-10 mx-auto min-h-[80vh] w-full max-w-[1320px] px-[var(--qz-page-x)] pb-20 pt-28 lg:pt-32'
        }
      >
        <RouteErrorBoundary resetKey={pathname}>
          <AnimatedRoutes />
        </RouteErrorBoundary>
      </main>
      {isEd ? <EdFooter /> : !isImmersive && <Footer />}
      <QzAssistant />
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
        <AppShell lenisRef={lenisRef} />
      </CinemaProvider>
    </BrowserRouter>
  )
}
