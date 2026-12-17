import { useEffect, useRef } from 'react'
import QassimzStage from '../../engine/QassimzStage.js'
import { startSmoothScroll, stopSmoothScroll } from '../../engine/SmoothScroll.js'
import { getTheme, subscribeTheme } from '../../utils/theme.js'

/* لوحة الرسم الواحدة + السكرول الناعم. بتتركب مرة في شِل الموقع الجديد. */
export default function StageCanvas() {
  const ref = useRef(null)
  useEffect(() => {
    startSmoothScroll()
    const stage = QassimzStage.get().mount(ref.current, { theme: getTheme() })
    const off = subscribeTheme((t) => stage.applyTheme(t))
    return () => {
      off()
      stage.unmount()
      stopSmoothScroll()
    }
  }, [])
  return <canvas ref={ref} className="qz-gl-canvas" aria-hidden="true" />
}
