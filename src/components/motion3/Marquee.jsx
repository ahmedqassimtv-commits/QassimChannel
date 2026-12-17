import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { scrollState } from '../../engine/SmoothScroll.js'

/* شريط كلام ماشي: سرعته واتجاهه من سرعة السكرول (lenis velocity).
   reverse = عكس الاتجاه. النسخ منفصلة (كل نسخة عنصر) عشان الرسم. */
export default function Marquee({ text, reverse = false, className = '', base = 2.2, copies = 4 }) {
  const trackRef = useRef(null)
  useEffect(() => {
    // برا الشاشة: الشريط بيقف (مفيش شغل كل فريم على حاجة مش باينة)
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(trackRef.current.parentElement)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let x = 0
    const span = 100 / copies // النص بيتكرر كل نسخة
    const tick = (t, dtMs) => {
      if (!visible) return
      const dt = Math.min(0.05, (dtMs || 16) / 1000)
      const v = reduce ? 0 : scrollState.velocity
      const speed = (reduce ? 0 : base) + Math.min(14, Math.abs(v) * 0.9)
      const dir = scrollState.direction * (reverse ? -1 : 1)
      x = (((x + speed * dt * dir * 0.35) % span) + span) % span
      trackRef.current.style.transform = `translate3d(${(x + span * 0.4).toFixed(3)}%,0,0)`
    }
    gsap.ticker.add(tick)
    return () => {
      io.disconnect()
      gsap.ticker.remove(tick)
    }
  }, [reverse, base, copies])
  return (
    <div className={`qz-marquee ${className}`} aria-hidden="true">
      <div ref={trackRef} className="qz-marquee-track">
        {Array.from({ length: copies }, (_, i) => (
          <span key={i} className="qz-marquee-item">
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}
