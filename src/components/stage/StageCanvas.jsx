import { useEffect, useRef, useState } from 'react'
import QassimzStage from '../../engine/QassimzStage.js'
import { startSmoothScroll, stopSmoothScroll } from '../../engine/SmoothScroll.js'
import { getTheme, subscribeTheme } from '../../utils/theme.js'
import GlassBackground from '../glass/GlassBackground.jsx'

/* لوحة الرسم الواحدة + السكرول الناعم. بتتركب مرة في شِل الموقع الجديد.
   لو الجهاز مفيهوش WebGL: الخلفية الزجاجية العادية (CSS) بتظهر مكانها. */
export default function StageCanvas({ section = 'home' }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const lenis = startSmoothScroll()
    // شاشة البداية لسه ظاهرة: السكرول واقف لحد ما تفتح
    if (document.documentElement.classList.contains('qz-preloading')) lenis?.stop()
    const stage = QassimzStage.get().mount(ref.current, { theme: getTheme(), section })
    if (stage.failed) setFailed(true)
    const off = subscribeTheme((t) => stage.applyTheme(t))
    return () => {
      off()
      stage.unmount()
      stopSmoothScroll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      {failed && <GlassBackground section={section} />}
      <canvas ref={ref} className="qz-gl-canvas" aria-hidden="true" />
    </>
  )
}
