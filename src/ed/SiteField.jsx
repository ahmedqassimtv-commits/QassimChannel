import { useEffect, useRef } from 'react'
import { mountLines } from './siteLines.js'

/* خلفية الموقع: خطوط كنتور ذهبية رفيعة بتتحرك ببطء ورا كل الصفحات (خطوط بس، من غير ملو ولا ماوس) */
export default function SiteField() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current?.querySelector('canvas')
    if (!canvas) return undefined
    return mountLines(canvas)
  }, [])
  return (
    <div ref={ref} className="qz-site-bg" aria-hidden="true">
      <canvas className="qz-lines" />
    </div>
  )
}
