import { createElement, useEffect, useRef } from 'react'
import { wipeIn } from '../../engine/TextMotion.js'

/* كلام بيظهر بالمسحة سطر سطر. as = نوع العنصر (h1, h2, p ...) */
export default function WipeText({ as = 'p', children, className = '', delay = 0, scroll = true, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    let anim = null
    let w = window.innerWidth
    const run = () => {
      anim?.kill()
      anim = wipeIn(el, { delay, scroll })
    }
    const start = () => run()
    if (document.fonts?.ready) document.fonts.ready.then(start)
    else start()
    // إعادة التقسيم لو العرض اتغيّر (السطور اتغيّرت)
    const onResize = () => {
      if (Math.abs(window.innerWidth - w) < 40) return
      w = window.innerWidth
      anim?.kill()
      anim = wipeIn(el, { delay: 0, scroll: false })
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      anim?.kill()
    }
  }, [delay, scroll])
  return createElement(as, { ref, className: `qz-wipe ${className}`, ...rest }, children)
}
