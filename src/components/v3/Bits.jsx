import { Link } from 'react-router-dom'
import WipeText from '../motion3/WipeText.jsx'
import SlotText from '../motion3/SlotText.jsx'

const V3 = { '/': '/v3', '/videos': '/v3/videos', '/videos/shorts': '/v3/videos/shorts' }

/* رابط: الصفحات الجديدة جوه /v3، والباقي للصفحات الحالية زي ما هي */
export function SmartLink({ to, children, ...rest }) {
  if (/^https?:/.test(to))
    return (
      <a href={to} target="_blank" rel="noreferrer" {...rest}>
        {children}
      </a>
    )
  if (V3[to])
    return (
      <Link to={V3[to]} {...rest}>
        {children}
      </Link>
    )
  return (
    <a href={to} {...rest}>
      {children}
    </a>
  )
}

/* عنوان قسم موحّد: سطر صغير + عنوان بالمسحة + رابط «الكل» */
export function Heading({ eyebrow, title, to, more = 'شوف الكل', as = 'h2' }) {
  return (
    <div className="qz3-head">
      <div>
        {eyebrow && <p className="qz3-eyebrow">{eyebrow}</p>}
        <WipeText as={as} key={title} className="qz3-title">
          {title}
        </WipeText>
      </div>
      {to && (
        <SmartLink to={to} className="qz3-more qz-cut">
          <SlotText>{more}</SlotText>
          <span aria-hidden="true">←</span>
        </SmartLink>
      )}
    </div>
  )
}

/* زرار بقطعة مايلة */
export function CutButton({ to, children, variant = 'main', onClick, ...rest }) {
  const cls = `qz3-btn qz3-btn-${variant} qz-cut`
  if (to)
    return (
      <SmartLink to={to} className={cls} {...rest}>
        <SlotText>{children}</SlotText>
      </SmartLink>
    )
  return (
    <button type="button" className={cls} onClick={onClick} {...rest}>
      <SlotText>{children}</SlotText>
    </button>
  )
}
