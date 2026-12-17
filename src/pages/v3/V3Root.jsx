import { lazy, Suspense, useEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StageCanvas from '../../components/stage/StageCanvas.jsx'
import FluidTouchToggle from '../../components/stage/FluidTouchToggle.jsx'
import Preloader from '../../components/v3/Preloader.jsx'
import V3Nav from '../../components/v3/V3Nav.jsx'
import FloatingHost from '../../components/ai/FloatingHost.jsx'
import QassimzStage from '../../engine/QassimzStage.js'
import { getLenis } from '../../engine/SmoothScroll.js'
import V3Home from './V3Home.jsx'
import { toV3 } from '../../components/v3/routes.js'
import '../../styles/v3.css'

const V3Videos = lazy(() => import('./V3Videos.jsx'))
const V3Stories = lazy(() => import('./V3Stories.jsx'))
const V3Articles = lazy(() => import('./V3Articles.jsx'))
const V3Article = lazy(() => import('./V3Article.jsx'))
const V3OnAir = lazy(() => import('./V3OnAir.jsx'))
const V3Books = lazy(() => import('./V3Books.jsx'))

/* ══ /v3 — الموقع الجديد (تجربة مخفية عن جوجل) ══════════════════════════
   الشِل: شاشة البداية + لوحة الرسم الواحدة + النافبار + الصفحات.
   «عن أحمد» و«الفِردِكت» و«قاع الأفكار» بيفضلوا الصفحات الحالية زي ما هي. */
export default function V3Root() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const curtainRef = useRef(null)
  // تنقّل قاسم الافتراضي: الصفحات الجديدة جوه /v3، والباقي للصفحات الحالية
  const go = (to) => {
    const v3 = toV3(to)
    if (v3) navigate(v3)
    else window.location.assign(to)
  }
  const first = useRef(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('qz3-root')
    return () => root.classList.remove('qz3-root')
  }, [])

  // مع كل صفحة: لفوق، ستارة مايلة بتنسحب، والأقسام والخلفية بتتسجل من جديد
  useEffect(() => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
    let off = () => {}
    const id = requestAnimationFrame(() => {
      const stage = QassimzStage.get()
      off = stage.observeSections(document.querySelector('.qz3-content'))
      ScrollTrigger.refresh()
    })
    if (!first.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const c = curtainRef.current
      gsap.fromTo(
        c,
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', visibility: 'visible' },
        {
          clipPath: 'polygon(0% 0%, 0% 0%, -12% 100%, 0% 100%)',
          duration: 0.9,
          ease: 'power4.inOut',
          onComplete: () => gsap.set(c, { visibility: 'hidden' }),
        },
      )
    }
    first.current = false
    return () => {
      cancelAnimationFrame(id)
      off()
    }
  }, [pathname])

  return (
    <div className="qz3" data-qz-silent>
      <Preloader />
      <StageCanvas />
      <V3Nav />
      <main className="qz3-content" id="main">
        <Suspense fallback={<div className="min-h-dvh" aria-hidden="true" />}>
          <Routes>
            <Route path="/v3" element={<V3Home />} />
            <Route path="/v3/videos" element={<V3Videos />} />
            <Route path="/v3/videos/shorts" element={<V3Videos shorts />} />
            <Route path="/v3/stories" element={<V3Stories />} />
            <Route path="/v3/articles" element={<V3Articles />} />
            <Route path="/v3/articles/:slug" element={<V3Article />} />
            <Route path="/v3/masaha/on-air" element={<V3OnAir />} />
            <Route path="/v3/masaha/books" element={<V3Books />} />
            <Route path="*" element={<V3Home />} />
          </Routes>
        </Suspense>
      </main>
      <div ref={curtainRef} className="qz3-curtain" aria-hidden="true" />
      <FluidTouchToggle />
      <FloatingHost tts go={go} />
    </div>
  )
}
