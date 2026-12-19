import { useEffect, useRef } from 'react'
import { mountFluid } from './fluid.js'

/* خلفية الموقع: نفس خطوط الكنتور الحيّة بتاعة أون إير، بلون واحد (ذهبي) ثابت ورا كل الصفحات.
   بتتني حوالين الماوس، والمكان اللي الماوس عدّى عليه بيتملي. مع تقليل الحركة: خطوط ثابتة. */
export default function SiteField() {
  const ref = useRef(null)
  useEffect(() => mountFluid(ref.current), [])
  return <div ref={ref} className="qz-site-bg" data-noise="" data-global="" aria-hidden="true" style={{ '--acc': '#E8C96A' }} />
}
