import { createElement, useEffect, useRef } from 'react'
import { ovalIn, wipeIn } from '../../engine/TextMotion.js'

/* كلام بيظهر بحركة: oval = كشف بيضاوي سطر سطر، sweep = شريط لوني بيمسح السطر.
   العربي بيتقسم لسطور بس (من غير تقطيع حروف). */
export default function Reveal4({ as = 'p', mode = 'oval', scroll = true, className = '', children, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let anim = null
    let w = window.innerWidth
    const run = (sc) => {
      anim?.kill()
      anim = mode === 'sweep' ? wipeIn(el, { scroll: sc }) : ovalIn(el, { scroll: sc })
    }
    ;(document.fonts?.ready ?? Promise.resolve()).then(() => run(scroll))
    const onResize = () => {
      if (Math.abs(window.innerWidth - w) < 40) return
      w = window.innerWidth
      run(false)
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      anim?.kill()
    }
  }, [mode, scroll])
  return createElement(as, { ref, className, ...rest }, children)
}
