import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ══ معرض أفقي متثبّت ══════════════════════════════════════════════════════
   من 992px وأكبر: القسم بيتثبّت والكروت بتتزحلق أفقيًا مع السكرول (من اليمين
   للشمال زي القراية)، وجوه كل كارت العنصر اللي عليه data-parallax بيتحرك
   أبطأ سنة (عمق). أصغر من 992px: شريط عادي بيتسحب بالصباع (scroll-snap). */
export default function HorizontalGallery({ children, className = '', head = null, ...rest }) {
  const outerRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    const outer = outerRef.current
    const track = trackRef.current
    const mm = gsap.matchMedia()
    mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
      const dist = () => Math.max(0, track.scrollWidth - track.clientWidth)
      const size = () => {
        outer.style.height = `${dist() + window.innerHeight}px`
      }
      size()
      const items = [...track.querySelectorAll('[data-parallax]')]
      // القياس مرة واحدة (مع كل refresh)، وبعدين كتابة transform بس — مفيش قراية
      // وكتابة متلخبطين في نفس الفريم
      let centers = []
      let D = 0
      const measure = () => {
        track.style.transform = ''
        items.forEach((el) => (el.style.transform = ''))
        D = dist()
        centers = items.map((el) => {
          const r = el.parentElement.getBoundingClientRect()
          return r.left + r.width / 2
        })
      }
      const st = ScrollTrigger.create({
        trigger: outer,
        start: 'top top',
        end: () => `+=${dist()}`,
        invalidateOnRefresh: true,
        onRefreshInit: () => {
          size()
          measure()
        },
        onUpdate: (self) => {
          const x = self.progress * D
          track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)` // RTL: لليمين = لقدّام
          const vw = window.innerWidth
          items.forEach((el, i) => {
            const c = (centers[i] + x - vw / 2) / vw
            el.style.transform = `translate3d(${(c * -60).toFixed(1)}px,0,0) scale(1.15)`
          })
        },
      })
      measure()
      const ro = new ResizeObserver(() => ScrollTrigger.refresh())
      ro.observe(track)
      return () => {
        st.kill()
        ro.disconnect()
        outer.style.height = ''
        track.style.transform = ''
        items.forEach((el) => (el.style.transform = ''))
      }
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={outerRef} className={`qz-hgal ${className}`} {...rest}>
      <div className="qz-hgal-sticky">
        {head}
        <div className="qz-hgal-viewport">
          <div ref={trackRef} className="qz-hgal-track">
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
