import { useEffect, useRef } from 'react'
import { mountLines } from './siteLines.js'

/* خلفية الموقع: خطوط كنتور ذهبية رفيعة بتتحرك ببطء ورا كل الصفحات (خطوط بس، من غير ملو ولا ماوس) */
export default function SiteField() {
  const ref = useRef(null)
  useEffect(() => mountLines(ref.current.querySelector('canvas')), [])
  return (
    <div ref={ref} className="qz-site-bg" aria-hidden="true">
      <canvas className="qz-lines" />
    </div>
  )
}
