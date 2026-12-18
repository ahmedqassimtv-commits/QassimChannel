import { Link } from 'react-router-dom'
import { toV4 } from './routes.js'
import Reveal4 from './Reveal4.jsx'
import SlotText from '../motion3/SlotText.jsx'

/* رابط ذكي: جوه التصميم الجديد لو الصفحة موجودة فيه، وإلا الصفحة الحالية */
export function A4({ to, children, ...rest }) {
  if (/^https?:/.test(to))
    return (
      <a href={to} target="_blank" rel="noreferrer" {...rest}>
        {children}
      </a>
    )
  const v4 = toV4(to)
  if (v4)
    return (
      <Link to={v4} {...rest}>
        {children}
      </Link>
    )
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  )
}

/* صورة يوتيوب: للشاشة الكبيرة أعلى جودة، ولو مش موجودة بترجع للأقل */
export function YtImg({ id, alt = '', eager = false, className = '', hd = false }) {
  // الكروت: mqdefault (16:9 ومتاحة دايمًا). الشاشة الكبيرة: أعلى جودة
  if (!hd)
    return <img className={className} src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  return (
    <img
      className={className}
      src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onLoad={(e) => {
        const img = e.currentTarget
        // يوتيوب بيرجّع صورة رمادية 120px لو مفيش نسخة عالية
        if (img.naturalWidth <= 120 && !img.dataset.fb) {
          img.dataset.fb = '1'
          img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
        }
      }}
    />
  )
}

/* عنوان قسم: عنوان واضح + سطر شرح + رابط اختياري */
export function Head4({ title, sub, to, more, as: H = 'h2' }) {
  return (
    <header className="q4-head">
      <div>
        <Reveal4 as={H} className="q4-h2" key={title}>
          {title}
        </Reveal4>
        {sub && <p className="q4-sub">{sub}</p>}
      </div>
      {to && (
        <A4 to={to} className="q4-link q4-roll">
          <SlotText>{more}</SlotText>
        </A4>
      )}
    </header>
  )
}

export const fmtDay = (d) => {
  if (!d) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d))
  } catch {
    return d
  }
}
