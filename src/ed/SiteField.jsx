import { useEffect, useRef } from 'react'
import { mountHeroField } from './heroField.js'

/* خلفية الموقع: نفس خريطة الكنتور اللي جوه لوجو الافتتاحية، ثابتة ورا الصفحات */
export default function SiteField() {
  const ref = useRef(null)
  useEffect(() => {
    const f = mountHeroField(ref.current, {
      tint: '#F0A34A',
      dprMax: 1.25,
      progress: 1,
      // افتتاحية الرئيسية بتغطي الشاشة: مفيش داعي نرسم وراها
      paused: () => {
        const h = document.querySelector('.ed .hero-photo')
        return Boolean(h && !h.classList.contains('off'))
      },
    })
    return () => f.destroy()
  }, [])
  return <canvas ref={ref} className="qz-site-field" aria-hidden="true" />
}
