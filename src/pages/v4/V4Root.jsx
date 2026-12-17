import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Nav4 from '../../components/v4/Nav4.jsx'
import Footer4 from '../../components/v4/Footer4.jsx'
import FloatingHost from '../../components/ai/FloatingHost.jsx'
import { toV4 } from '../../components/v4/routes.js'
import Home4 from './Home4.jsx'
import '../../styles/v4.css'

const Videos4 = lazy(() => import('./Videos4.jsx'))
const Stories4 = lazy(() => import('./Stories4.jsx'))
const Articles4 = lazy(() => import('./Articles4.jsx'))
const Article4 = lazy(() => import('./Article4.jsx'))
const OnAir4 = lazy(() => import('./OnAir4.jsx'))
const Books4 = lazy(() => import('./Books4.jsx'))

/* ══ /v4 — تصميم «قاعة العرض» (تجربة مخفية عن جوجل، مش منشورة) ═══════════ */
export default function V4Root() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.classList.add('q4-root')
    return () => document.documentElement.classList.remove('q4-root')
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const go = (to) => {
    const v4 = toV4(to)
    if (v4) navigate(v4)
    else window.location.assign(to)
  }

  return (
    <div className="q4" data-qz-silent>
      <a className="q4-skip" href="#q4-main">
        انتقل للمحتوى
      </a>
      <Nav4 />
      <main id="q4-main">
        <Suspense fallback={<div className="q4-loading" aria-busy="true" />}>
          <Routes>
            {/* مسارات نسبية: الأب هو /v4/* */}
            <Route index element={<Home4 />} />
            <Route path="videos" element={<Videos4 />} />
            <Route path="stories" element={<Stories4 />} />
            <Route path="articles" element={<Articles4 />} />
            <Route path="articles/:slug" element={<Article4 />} />
            <Route path="on-air" element={<OnAir4 />} />
            <Route path="books" element={<Books4 />} />
            <Route path="*" element={<Home4 />} />
          </Routes>
        </Suspense>
      </main>
      <Footer4 />
      <FloatingHost tts go={go} />
    </div>
  )
}
