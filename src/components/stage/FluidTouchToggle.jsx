import { useEffect, useState } from 'react'
import { getLenis } from '../../engine/SmoothScroll.js'

/* على الموبايل: اللمس بيحرّك الصفحة. الزرار ده بيثبّت الصفحة عشان صباعك
   يرسم في السائل، وبعدين ترجع للتمرير. */
export default function FluidTouchToggle() {
  const [touch, setTouch] = useState(false)
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: none) and (pointer: coarse)')
    const on = () => setTouch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('qz-fluid-pinned', pinned)
    const l = getLenis()
    if (pinned) l?.stop()
    else l?.start()
    return () => {
      root.classList.remove('qz-fluid-pinned')
      getLenis()?.start()
    }
  }, [pinned])
  if (!touch) return null
  return (
    <>
      {pinned && <div className="qz-fluid-catcher" aria-hidden="true" />}
      <button type="button" className="qz-fluid-toggle qz-cut" onClick={() => setPinned((v) => !v)} aria-pressed={pinned}>
        {pinned ? 'ارجع للتمرير' : 'اضغط للتثبيت'}
      </button>
    </>
  )
}
