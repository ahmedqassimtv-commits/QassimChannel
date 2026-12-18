import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import BrandLogo from '../components/brand/BrandLogo.jsx'
import { IDEAS_NOTEBOOKS } from '../data/ideasNotebooks.js'
import { lockScroll, unlockScroll } from '../lib/scroll.js'
import { playGlassTap } from '../utils/glassSound.js'

/* ══ قاع الأفكار — Superr Full-Page Notebook Experience ═════════════════
   صفحة كاملة بأرضية الورق الكريمي (#faf7f2) بدون قص أو برواز خارجي،
   تطبّق جميع قواعد وتوكنز Superr — Style Reference المرفقة:
   - Canvas: #faf7f2 (Cream Paper) ممتد بعرض وطول الصفحة بالكامل
   - Headlines: 104px weight 600 Cocoa Ink (#33251a), line-height 1.08, محاذاة لبداية السطر
   - Handwritten Captions: 20-24px Marker Orange (#c86d3b) مع أسهم منحنية 1.5px بلون الحبر الفحمي (#2b2723)
   - Pill Action Buttons: 20px radius, 1.5px Charcoal (#2b2723) border, cream fill (#faf7f2) في كل الحالات
   - Product Notebooks: دفاتر مائلة 5–8 درجات (جلد بني، أزرق بسحب بيضاء، وردي) مع استيكر الاسم المصفّح
   - Sticker Illustrations: استيكرات مسطّحة بحدود 2px داكنة مائلة بزاوية 5–15 درجة بدون ظلال
   - Footer Brand Band: شريط برتقالي (#c86d3b) بعرض الصفحة بالكامل وبحافة علوية 56px. */

const CATEGORIES = ['كل الدفاتر', 'بذور الحلقات', 'تأملات سينمائية', 'مسودات لم تكتمل']

const IDEAS_EMAIL = 'contact@qassimz.com'
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${IDEAS_EMAIL}`

const EPISODE_GUIDE_STEPS = [
  {
    num: '٠١',
    title: 'ابدأ بسؤال أو زاوية لافتة',
    desc: 'اختر فكرة يمكن تلخيصها في سؤال واحد يثير الفضول، مثل: «لماذا تبقى بعض النهايات الصامتة عالقة في ذاكرتنا؟».',
  },
  {
    num: '٠٢',
    title: 'وضّح لماذا تستحق أن تكون حلقة',
    desc: 'اكتب في سطرين أو ثلاثة ما الشعور أو الزاوية الجديدة التي سيخرج بها المشاهد بعد مشاهدة الحلقة.',
  },
  {
    num: '٠٣',
    title: 'أضف مرجعاً أو مثالاً (اختياري)',
    desc: 'اذكر فيلماً أو مسلسلاً أو كتاباً أو رابطاً يقرّب الصورة؛ مثال واحد واضح يختصر شرحاً طويلاً.',
  },
  {
    num: '٠٤',
    title: 'النشر باسمك في قاع الأفكار',
    desc: 'تُراجع كل الأفكار بواسطة أحمد قاسم، وإذا أُعجبته فكرتك وتحوّلت لحلقة سيُنشر لها دفتر خاص هنا مع كتابة اسمك كصاحب الفكرة.',
  },
]

/* ── Top-left Brand Mark: Small illustrated hand/pointing icon (~32px) in Charcoal ── */
function HandBrandMark() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="text-[#2b2723]"
    >
      <path
        d="M14 17V7.5C14 6.12 15.12 5 16.5 5C17.88 5 19 6.12 19 7.5V15M19 13.5C19 12.12 20.12 11 21.5 11C22.88 11 24 12.12 24 13.5V16M24 15.5C24 14.12 25.12 13 26.5 13C27.88 13 29 14.12 29 15.5V22.5C29 27.75 24.75 32 19.5 32H16.5C12.5 32 9.5 29.5 8 26L5.5 20.5C4.9 19.2 5.5 17.7 6.8 17.2C8 16.7 9.4 17.3 10 18.5L11.5 21.5V17C11.5 15.62 12.62 14.5 14 14.5"
        stroke="#2b2723"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#faf7f2"
      />
    </svg>
  )
}

/* ── Marker Highlight: inline word in #c86d3b with rough hand-drawn 2.5px underline ── */
function MarkerHighlight({ children }) {
  return (
    <span className="qz-superr-highlight">
      {children}
      <svg viewBox="0 0 110 10" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M2 6.5 C 24 2.5, 46 8.5, 68 4.5 C 86 2.5, 98 7.5, 108 4.5"
          fill="none"
          stroke="#c86d3b"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

/* ── Hand-drawn Arrow: Thin 1.5px Charcoal (#2b2723) stroke curved arrow, no arrowhead fill ── */
function CharcoalCurvedArrow({ flip = false, className = '' }) {
  return (
    <svg
      width="56"
      height="42"
      viewBox="0 0 56 42"
      fill="none"
      className={className}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <path
        d="M6 7 C 22 3, 38 11, 46 34"
        stroke="#2b2723"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M38 30 C 42 33, 45 35, 47 36 C 48 32, 49 27, 51 23"
        stroke="#2b2723"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ── Sticker Illustration: Flat 2D characters with 2px dark outlines, rotated 5-15° ── */
function Sticker({ type = 'bolt', size = 54, rotate = '10deg', className = '' }) {
  return (
    <span
      className={`qz-superr-sticker ${className}`}
      style={{ width: size, height: size, transform: `rotate(${rotate})` }}
      aria-hidden="true"
    >
      {type === 'bolt' && (
        <svg viewBox="0 0 56 56" fill="none" className="size-full">
          <path
            d="M31 6L11 31H27L23 50L45 24H29L31 6Z"
            fill="#6b8fae"
            stroke="#2b2723"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {type === 'bear' && (
        <svg viewBox="0 0 56 56" fill="none" className="size-full">
          <circle cx="15" cy="15" r="7" fill="#c88a9e" stroke="#2b2723" strokeWidth="2" />
          <circle cx="41" cy="15" r="7" fill="#c88a9e" stroke="#2b2723" strokeWidth="2" />
          <rect
            x="10"
            y="14"
            width="36"
            height="32"
            rx="16"
            fill="#c88a9e"
            stroke="#2b2723"
            strokeWidth="2"
          />
          <circle cx="22" cy="28" r="2.2" fill="#2b2723" />
          <circle cx="34" cy="28" r="2.2" fill="#2b2723" />
          <ellipse cx="28" cy="34" rx="5.5" ry="4" fill="#faf7f2" stroke="#2b2723" strokeWidth="1.8" />
          <circle cx="28" cy="33" r="1.6" fill="#2b2723" />
        </svg>
      )}
      {type === 'heart' && (
        <svg viewBox="0 0 56 56" fill="none" className="size-full">
          <path
            d="M28 47C28 47 8 34 8 19.5C8 12.5 13.5 8 19.5 8C23.5 8 26.5 10 28 13C29.5 10 32.5 8 36.5 8C42.5 8 48 12.5 48 19.5C48 34 28 47 28 47Z"
            fill="#c86d3b"
            stroke="#2b2723"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="23" r="3.2" fill="#faf7f2" stroke="#2b2723" strokeWidth="1.8" />
          <circle cx="34" cy="23" r="3.2" fill="#faf7f2" stroke="#2b2723" strokeWidth="1.8" />
          <circle cx="22" cy="23" r="1.4" fill="#2b2723" />
          <circle cx="34" cy="23" r="1.4" fill="#2b2723" />
        </svg>
      )}
      {type === 'ghost' && (
        <svg viewBox="0 0 56 56" fill="none" className="size-full">
          <path
            d="M12 46V24C12 14.6 19.2 8 28 8C36.8 8 44 14.6 44 24V46L38.5 41.5L33 46L28 41.5L23 46L17.5 41.5L12 46Z"
            fill="#faf7f2"
            stroke="#2b2723"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="23" cy="24" r="2.4" fill="#2b2723" />
          <circle cx="33" cy="24" r="2.4" fill="#2b2723" />
        </svg>
      )}
      {type === 'sprout' && (
        <svg viewBox="0 0 56 56" fill="none" className="size-full">
          <path
            d="M28 46V24M28 28C28 19 19 15 13 19C13 26 20 30 28 28ZM28 24C28 15 37 12 43 16C43 23 36 26 28 24Z"
            fill="#628b6f"
            stroke="#2b2723"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  )
}

/* ── Name Label Sticker: White card, 1px Charcoal border, 8px radius, 3 fields ── */
function NameLabelSticker({ name, classLabel, rollNo }) {
  return (
    <div className="qz-superr-label" dir="rtl">
      <div className="qz-superr-label-row">
        <span className="qz-superr-label-key">الاسم / Name:</span>
        <span className="qz-superr-label-name">{name}</span>
      </div>
      <div className="qz-superr-label-row">
        <span className="qz-superr-label-key">القسم / Class:</span>
        <span className="qz-superr-label-meta">{classLabel}</span>
      </div>
      <div className="qz-superr-label-row">
        <span className="qz-superr-label-key">رقم الدفتر / Roll no.:</span>
        <span className="qz-superr-label-meta qz-latin">{rollNo}</span>
      </div>
    </div>
  )
}

/* ── غلاف الدفتر حسب النوع (جلد بني / أزرق هادئ / وردي / أخضر) ── */
function getCoverPalette(style) {
  switch (style) {
    case 'blue-clouds':
      return {
        backgroundColor: '#5e7f9d',
        backgroundImage:
          'linear-gradient(145deg, rgba(250, 247, 242, 0.1) 0%, transparent 55%, rgba(43, 39, 35, 0.12) 100%)',
        color: '#faf7f2',
      }
    case 'rose-pink':
      return {
        backgroundColor: '#c88a9e',
        backgroundImage:
          'linear-gradient(145deg, rgba(250, 247, 242, 0.18) 0%, transparent 60%)',
        color: '#2b2723',
      }
    case 'sprout-green':
      return {
        backgroundColor: '#628b6f',
        backgroundImage:
          'linear-gradient(145deg, rgba(250, 247, 242, 0.12) 0%, transparent 60%)',
        color: '#faf7f2',
      }
    case 'brown-leather':
    default:
      return {
        backgroundColor: '#6e4d37',
        backgroundImage:
          'linear-gradient(145deg, rgba(250, 247, 242, 0.08) 0%, transparent 55%, rgba(20, 14, 10, 0.16) 100%)',
        color: '#faf7f2',
      }
  }
}

function ProductNotebookCard({ notebook, isLifted = false, onOpen }) {
  const cover = getCoverPalette(notebook.coverStyle)
  return (
    <div
      className="qz-superr-notebook"
      data-lifted={isLifted ? 'true' : undefined}
      style={{
        ...cover,
        transform: `rotate(${notebook.tilt || '-6deg'})`,
      }}
      onClick={(e) => {
        playGlassTap()
        onOpen(notebook, e.currentTarget)
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(notebook, e.currentTarget)
        }
      }}
      aria-label={`افتح دفتر ${notebook.title}`}
    >
      {/* قلم الألوان المرفق بجانب الدفتر */}
      <span
        className="qz-superr-pencil"
        style={{ backgroundColor: notebook.pencilColor || '#c86d3b' }}
        aria-hidden="true"
      />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-block rounded-[20px] border border-[#2b2723] bg-[#faf7f2] px-3 py-0.5 font-[family-name:var(--font-geist)] text-[13px] font-medium text-[#2b2723]"
          >
            {notebook.category}
          </span>
          {/* ختم لوجو قاسمز المحفور بدقة */}
          <span className="qz-superr-stamp" aria-hidden="true" title="ختم قاسمز">
            <BrandLogo variant="solid" className="h-3.5 w-auto" />
          </span>
        </div>

        <h3 className="mt-5 font-[family-name:var(--font-gelica)] text-[25px] font-semibold leading-[1.52]">
          {notebook.title}
        </h3>

        {notebook.suggestedBy && (
          <p className="mt-2 inline-block rounded-full border border-current/35 px-3 py-0.5 font-[family-name:var(--font-geist)] text-[12px] font-semibold">
            فكرة المتابع: {notebook.suggestedBy}
          </p>
        )}

        <p className="mt-3 font-[family-name:var(--font-body-ar)] text-[15px] leading-[1.82] opacity-90">
          {notebook.summary}
        </p>
      </div>

      <div className="mt-6 space-y-3">
        <NameLabelSticker
          name={notebook.studentName}
          classLabel={notebook.classLabel}
          rollNo={notebook.rollNo}
        />
        <div className="flex items-center justify-between font-[family-name:var(--font-geist)] text-[13px] font-medium opacity-90">
          <span>{notebook.pages}</span>
          <span className="underline underline-offset-4">افتح الدفتر ←</span>
        </div>
      </div>
    </div>
  )
}

export default function IdeasCastle() {
  const notebooks = IDEAS_NOTEBOOKS
  const [activeCategory, setActiveCategory] = useState('كل الدفاتر')
  const [selectedBook, setSelectedBook] = useState(null)
  const [liftedBookId, setLiftedBookId] = useState(null)
  const [bookSettled, setBookSettled] = useState(false)
  const [originFlight, setOriginFlight] = useState({ x: 0, y: 24, scale: 0.72, rotate: -6 })
  const [newIdeaOpen, setNewIdeaOpen] = useState(false)

  // القفل على خطوتين: الأول الصفحة اليمين بترجع للورقة المتحركة (bookSettled=false)
  // وبعد ما الفريم ده يترسم بنبدأ الخروج، فالدفتر بيتقفل فعلًا قبل ما يرجع لمكانه
  // (لو الاتنين في نفس اللحظة، الخروج بياخد آخر شكل والورقة مستخبية فمفيش قفلة).
  const handleCloseBook = () => {
    setBookSettled(false)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setSelectedBook(null)
        // الدفتر في الرف بيرجع يظهر قبل نهاية الرجوع بلحظة (وهو مغطّى بالنسخة الطايرة
        // في نفس المكان)، فمفيش فريم فاضي بين النسختين
        window.setTimeout(() => setLiftedBookId(null), 900)
      }),
    )
  }

  const handleOpenBook = (book, cardEl) => {
    setBookSettled(false)
    // الموبايل: الدفتر بيتفتح كصفحات تحت بعض (من غير قلبة 3D)، فبيطلع بنعومة من تحت
    // بدل ما يطير من مكان الدفتر
    if (typeof window !== 'undefined' && window.innerWidth <= 820) {
      setOriginFlight({ x: 0, y: 48, scale: 0.96, rotate: 0, restRotate: 0, fade: true })
    } else if (cardEl && typeof window !== 'undefined') {
      const rect = cardEl.getBoundingClientRect()
      const unrotatedW = cardEl.offsetWidth || rect.width
      const stageW = Math.min(920, window.innerWidth * 0.92, (window.innerHeight * 0.8 * 6) / 3.9)
      const scale = Math.min(1.05, Math.max(0.5, unrotatedW / (stageW * 0.5)))
      const closedCenterX = window.innerWidth / 2 - stageW * 0.25 * scale
      const closedCenterY = window.innerHeight / 2
      const cardCenterX = rect.left + rect.width / 2
      const cardCenterY = rect.top + rect.height / 2
      const tiltNum = parseFloat(book.tilt || '-5') || 0
      // زاوية الدفتر الحالية فعلًا (وقت الضغط بيبقى عليه hover فزاويته 0)، عشان
      // الطيران يبدأ من نفس الشكل اللي إيدك عليه من غير قفزة
      let nowAngle = tiltNum
      const m = getComputedStyle(cardEl).transform
      if (m && m !== 'none') {
        const v = m.match(/matrix\(([^)]+)\)/)?.[1]?.split(',').map(Number)
        if (v) nowAngle = Math.round((Math.atan2(v[1], v[0]) * 180) / Math.PI * 10) / 10
      }
      setOriginFlight({
        x: Math.round(cardCenterX - closedCenterX),
        y: Math.round(cardCenterY - closedCenterY),
        scale: Number(scale.toFixed(4)),
        rotate: nowAngle,
        restRotate: tiltNum,
      })
    } else {
      setOriginFlight({ x: 0, y: 24, scale: 0.78, rotate: -5, restRotate: -5 })
    }
    setLiftedBookId(book.id)
    setSelectedBook(book)
  }
  const [guideOpen, setGuideOpen] = useState(false)
  const [ideaTitle, setIdeaTitle] = useState('')
  const [ideaCat, setIdeaCat] = useState('بذور الحلقات')
  const [ideaSummary, setIdeaSummary] = useState('')
  const [senderName, setSenderName] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [ideaRefs, setIdeaRefs] = useState('')
  const [sendStatus, setSendStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'fallback'
  const [sendFeedback, setSendFeedback] = useState('')

  // إيقاف التمرير الخلفي عبر القفل الموحّد وإغلاق الدفتر بزر Escape عند الفتح
  useEffect(() => {
    if (!selectedBook) return undefined
    lockScroll()
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleCloseBook()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      unlockScroll()
    }
  }, [selectedBook])

  const heroBrown = notebooks[0]
  const blueBook = notebooks[1] || notebooks[0]
  const pinkBook = notebooks[2] || notebooks[0]

  const filtered = useMemo(() => {
    if (activeCategory === 'كل الدفاتر') return notebooks
    return notebooks.filter((n) => n.category === activeCategory)
  }, [notebooks, activeCategory])

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(`فكرة حلقة جديدة من قاع الأفكار: ${ideaTitle.trim() || 'اقتراح حلقة'}`)
    const body = encodeURIComponent(
      [
        `عنوان الفكرة: ${ideaTitle.trim()}`,
        `التصنيف: ${ideaCat}`,
        `الاسم: ${senderName.trim() || 'زائر من القناة'}`,
        senderEmail.trim() ? `البريد للتواصل: ${senderEmail.trim()}` : '',
        '',
        `تفاصيل الفكرة:\n${ideaSummary.trim()}`,
        ideaRefs.trim() ? `\nمراجع أو أمثلة مقترحة:\n${ideaRefs.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    return `mailto:${IDEAS_EMAIL}?subject=${subject}&body=${body}`
  }

  const handleSubmitIdea = async (e) => {
    e.preventDefault()
    if (!ideaTitle.trim() || sendStatus === 'sending') return
    playGlassTap()
    setSendStatus('sending')
    setSendFeedback('')

    const authorLabel = senderName.trim().slice(0, 80) || 'زائر من قناة قاسمز'
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), 15000)

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: ctrl.signal,
        body: JSON.stringify({
          _subject: `فكرة حلقة جديدة من قاع الأفكار: ${ideaTitle.trim().slice(0, 140)}`,
          _template: 'table',
          _honey: '',
          الاسم: authorLabel,
          البريد_الإلكتروني: senderEmail.trim().slice(0, 120) || 'غير مضاف',
          التصنيف: ideaCat,
          عنوان_الفكرة: ideaTitle.trim().slice(0, 140),
          تفاصيل_الفكرة: ideaSummary.trim().slice(0, 2000),
          مراجع_وأمثلة: ideaRefs.trim().slice(0, 400) || 'لا توجد',
          المصدر: 'قاع الأفكار — منصة قاسمز',
        }),
      })

      if (!res.ok) throw new Error('FormSubmit rejected')

      setSendStatus('sent')
      setSendFeedback(
        `تم إرسال فكرتك بنجاح إلى ${IDEAS_EMAIL}! سيراجعها أحمد قاسم، وإذا نالت إعجابه وتحوّلت إلى حلقة سيُنشر لها دفتر خاص هنا باسمك.`,
      )
      setIdeaTitle('')
      setIdeaSummary('')
      setSenderName('')
      setSenderEmail('')
      setIdeaRefs('')
    } catch {
      setSendStatus('fallback')
      setSendFeedback(
        `تعذّر الإرسال التلقائي الآن — اضغط على الزر أدناه لإرسال فكرتك مباشرة إلى ${IDEAS_EMAIL} عبر تطبيق البريد.`,
      )
    } finally {
      window.clearTimeout(timer)
    }
  }

  return (
    <div className="qz-superr-page" dir="rtl">
      <div className="qz-superr-container">
        {/* ── Top Header Row: 32px hand icon on one side, Pill Action Button on the other ── */}
        <header className="qz-superr-header">
          <div className="flex items-center gap-3">
            <HandBrandMark />
            <span className="qz-superr-caption !text-[20px]">قاع الأفكار · دفتر قاسمز</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="qz-superr-btn"
              onClick={() => {
                playGlassTap()
                setGuideOpen((v) => !v)
              }}
            >
              <span>{guideOpen ? 'إخفاء الدليل' : 'كيف تكتب فكرة حلقة؟'}</span>
            </button>
            <button
              type="button"
              className="qz-superr-btn"
              onClick={() => {
                playGlassTap()
                setNewIdeaOpen((v) => !v)
                setSendStatus('idle')
                setSendFeedback('')
              }}
            >
              <span>{newIdeaOpen ? 'إغلاق النموذج' : 'اقترح فكرة حلقة!'}</span>
            </button>
          </div>
        </header>

        {/* ── دليل كيفية كتابة فكرة حلقة لزوار القناة ── */}
        <AnimatePresence>
          {guideOpen && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 overflow-hidden"
              aria-label="دليل كتابة فكرة حلقة"
            >
              <div className="qz-superr-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="qz-superr-caption !text-[19px]">دليل زوار قناة قاسمز</span>
                    <h2 className="mt-1 font-[family-name:var(--font-gelica)] text-[26px] font-semibold leading-[1.5] text-[#33251a]">
                      كيف تكتب فكرة حلقة مميّزة في ٤ خطوات بسيطة؟
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="qz-superr-btn"
                    onClick={() => {
                      playGlassTap()
                      setGuideOpen(false)
                      setNewIdeaOpen(true)
                    }}
                  >
                    <span>ابدأ بكتابة فكرتك الآن ←</span>
                  </button>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {EPISODE_GUIDE_STEPS.map((step) => (
                    <div
                      key={step.num}
                      className="rounded-[10px] border border-[#2b2723]/25 bg-[#faf7f2] p-4"
                    >
                      <span className="qz-superr-caption !text-[18px]">{step.num}</span>
                      <h3 className="mt-1 font-[family-name:var(--font-gelica)] text-[19px] font-semibold leading-[1.5] text-[#33251a]">
                        {step.title}
                      </h3>
                      <p className="mt-2 font-[family-name:var(--font-body-ar)] text-[15px] leading-[1.82] text-[#33251a]/88">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── نموذج اقتراح فكرة حلقة وإرسالها مباشرة لبريد contact@qassimz.com ── */}
        <AnimatePresence>
          {newIdeaOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmitIdea}
              className="mt-6 overflow-hidden"
            >
              <div className="qz-superr-card">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="qz-superr-caption !text-[19px]">
                      تصل رسالتك مباشرة إلى بريد القناة ({IDEAS_EMAIL})
                    </span>
                    <h2 className="mt-1 font-[family-name:var(--font-gelica)] text-[26px] font-semibold leading-[1.5] text-[#33251a]">
                      اقترح فكرة حلقة جديدة لقناة قاسمز
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="qz-superr-tag !py-1.5 !text-[14px]"
                      onClick={() => setGuideOpen((v) => !v)}
                    >
                      <span>{guideOpen ? 'إخفاء خطوات الكتابة' : 'كيف أكتب فكرة قوية؟'}</span>
                    </button>
                    <Sticker type="heart" size={44} rotate="-8deg" />
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                      اسمك أو لقبك (اختياري لذكره في الحلقة)
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="مثال: كريم / @username"
                      className="qz-superr-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                      بريدك الإلكتروني (اختياري للرد عليك)
                    </label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="name@example.com"
                      dir="ltr"
                      className="qz-superr-input text-right"
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                      عنوان الفكرة أو السؤال المركزي *
                    </label>
                    <input
                      type="text"
                      required
                      value={ideaTitle}
                      onChange={(e) => setIdeaTitle(e.target.value)}
                      placeholder="مثال: كيف تصنع الإضاءة ذاكرة المشهد؟"
                      className="qz-superr-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                      القسم / نوع الحلقة
                    </label>
                    <select
                      value={ideaCat}
                      onChange={(e) => setIdeaCat(e.target.value)}
                      className="qz-superr-input"
                    >
                      {CATEGORIES.filter((c) => c !== 'كل الدفاتر').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                    شرح الفكرة ولماذا تستحق أن تصبح حلقة *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={ideaSummary}
                    onChange={(e) => setIdeaSummary(e.target.value)}
                    placeholder="اكتب الزاوية التي تهمك، وما الذي يجعل هذه القصة أو الفكرة ممتعة للمشاهد..."
                    className="qz-superr-input"
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block font-[family-name:var(--font-geist)] text-[15px] font-medium text-[#33251a]">
                    مراجع، أفلام، أو روابط مقترحة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={ideaRefs}
                    onChange={(e) => setIdeaRefs(e.target.value)}
                    placeholder="مثال: فيلم Close-Up أو كتاب أو رابط مقال..."
                    className="qz-superr-input"
                  />
                </div>

                {sendFeedback && (
                  <div
                    role="status"
                    className="mt-4 rounded-[10px] border border-[#2b2723]/30 bg-[#faf7f2] px-4 py-3 font-[family-name:var(--font-geist)] text-[15px] leading-[1.7] text-[#33251a]"
                  >
                    <p>{sendFeedback}</p>
                    {sendStatus === 'fallback' && (
                      <a
                        href={buildMailtoHref()}
                        className="qz-superr-btn mt-3 inline-flex"
                      >
                        <span>افتح تطبيق البريد لإرسال الفكرة الآن</span>
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-[family-name:var(--font-geist)] text-[13px] leading-[1.7] text-[#33251a]/80">
                    الدفاتر تُنشر بواسطة أحمد قاسم فقط — ولو أُعجبته فكرتك وعمل منها حلقة ستُنشر هنا في دفتر مستقل باسمك.
                  </span>
                  <button
                    type="submit"
                    disabled={sendStatus === 'sending'}
                    className="qz-superr-btn disabled:opacity-60"
                  >
                    <span>
                      {sendStatus === 'sending'
                        ? 'جاري إرسال الفكرة للإيميل...'
                        : 'أرسل فكرة الحلقة إلى أحمد ←'}
                    </span>
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* ── ١. الواجهة الافتتاحية (Asymmetric Two-Column Hero — Prompt 1) ── */}
        <section className="mt-10 grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          {/* العمود النصي: محاذاة لبداية السطر بدون توسيط بعد السطر الأول */}
          <div className="text-right">
            <h1 className="qz-superr-display">
              قاع الأفكار
              <br />
              ودفتر المسودات.
            </h1>

            <p className="qz-superr-caption mt-6">أهلاً بصنّاع الحكايات،</p>

            <p className="qz-superr-body mt-4 max-w-xl">
              هنا تجتمع الأفكار الخام قبل أن تتحول إلى حلقات ومراجعات — دفاتر مرقّمة في كل صفحة،
              هوامش واسعة للشخبطة وتفكيك الكادرات، ومسودات مكتوبة{' '}
              <MarkerHighlight>بجد!</MarkerHighlight> لكل من يفكر بالصورة والقلم.
            </p>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="qz-superr-btn"
                  onClick={() => {
                    playGlassTap()
                    handleOpenBook(heroBrown)
                  }}
                >
                  <span>افتح الدفتر الرئيسي!</span>
                </button>
                <button
                  type="button"
                  className="qz-superr-btn"
                  onClick={() => {
                    playGlassTap()
                    setNewIdeaOpen(true)
                    setGuideOpen(true)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  <span>اقترح فكرة حلقة للقناة</span>
                </button>
              </div>
              <p className="qz-superr-preorder">
                الطبعة التفاعلية لعام ٢٠٢٦ · الدفاتر تُحرَّر وتُنشر بواسطة أحمد قاسم، والأفكار المختارة من المتابعين تُنشر هنا بأسمائهم.
              </p>
            </div>
          </div>

          {/* العمود البصري: الدفتر الجلدي البني المائل 5-8° مع استيكر البرق الأزرق والدب الوردي */}
          <div className="qz-superr-notebook-wrap relative py-6">
            <div className="mb-4 flex w-full max-w-[390px] items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <Sticker type="bolt" size={50} rotate="-11deg" />
                <Sticker type="bear" size={52} rotate="9deg" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="qz-superr-caption" style={{ transform: 'rotate(-4deg)' }}>
                  {heroBrown.handCaption}
                </span>
                <CharcoalCurvedArrow />
              </div>
            </div>

            <ProductNotebookCard
              notebook={heroBrown}
              isLifted={liftedBookId === heroBrown.id}
              onOpen={handleOpenBook}
            />
          </div>
        </section>

        {/* ── ٢. صف عرض الدفاتر المزدوج (Product Showcase Row — Prompt 2) ── */}
        <section className="mt-[64px] pt-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-8">
            {/* الدفتر الأزرق بالسحب البيضاء */}
            <div className="qz-superr-notebook-wrap">
              <div className="mb-3 flex items-center gap-2">
                <span className="qz-superr-caption" style={{ transform: 'rotate(-5deg)' }}>
                  {blueBook.handCaption}
                </span>
                <CharcoalCurvedArrow />
              </div>
              <ProductNotebookCard
                notebook={blueBook}
                isLifted={liftedBookId === blueBook.id}
                onOpen={handleOpenBook}
              />
            </div>

            {/* اللحظة الطباعية المتوسطة بين الدفترين */}
            <div className="mx-auto max-w-xs py-6 text-center">
              <div className="mb-3 flex justify-center gap-3">
                <Sticker type="heart" size={46} rotate="-9deg" />
                <Sticker type="ghost" size={46} rotate="12deg" />
              </div>
              <span className="qz-superr-caption">مثل صناعة</span>
              <h2 className="mt-2 font-[family-name:var(--font-gelica)] text-[34px] font-medium leading-[1.52] text-[#33251a]">
                دفترنا الخاص.
                <br />
                بطريقتنا الخاصة.
              </h2>
              <p className="mt-4 font-[family-name:var(--font-body-ar)] text-[17px] leading-[1.85] text-[#33251a]/85">
                اضغط على أي دفتر لتقرأ الملاحظات المسطّرة على هوامشه.
              </p>
            </div>

            {/* الدفتر الوردي */}
            <div className="qz-superr-notebook-wrap">
              <div className="mb-3 flex items-center gap-2">
                <CharcoalCurvedArrow flip />
                <span className="qz-superr-caption" style={{ transform: 'rotate(4deg)' }}>
                  {pinkBook.handCaption}
                </span>
              </div>
              <ProductNotebookCard
                notebook={pinkBook}
                isLifted={liftedBookId === pinkBook.id}
                onOpen={handleOpenBook}
              />
            </div>
          </div>
        </section>

        {/* ── ٣. فكرة قسم قاع الأفكار ولماذا صُنع (Dew Drop #f2ece3 Cards) ── */}
        <section className="mt-[64px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="qz-superr-caption">فكرة القسم</span>
              <h2 className="mt-2 font-[family-name:var(--font-gelica)] text-[clamp(30px,4vw,44px)] font-semibold leading-[1.48] text-[#33251a]">
                لماذا صُنع «قاع الأفكار»؟
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Sticker type="sprout" size={44} rotate="-8deg" />
              <Sticker type="bolt" size={44} rotate="11deg" />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="qz-superr-card">
              <span className="qz-superr-caption !text-[19px]">٠١ · قبل أن تضيء الكاميرا</span>
              <h3 className="mt-3 font-[family-name:var(--font-gelica)] text-[24px] font-semibold leading-[1.52] text-[#33251a]">
                مختبر المسودات الأولى
              </h3>
              <p className="mt-4 font-[family-name:var(--font-body-ar)] text-[17px] leading-[1.85] text-[#33251a]/90">
                قاع الأفكار هو المطبخ الخلفي لقاسمز؛ هنا نجمع الشرارات الأولى والأسئلة التي تخطر في منتصف الليل أو بين سطور الكتب قبل أن تتحول إلى حلقات ومراجعات.
              </p>
            </div>

            <div className="qz-superr-card">
              <span className="qz-superr-caption !text-[19px]">٠٢ · التفكير بصوتٍ مسموع</span>
              <h3 className="mt-3 font-[family-name:var(--font-gelica)] text-[24px] font-semibold leading-[1.52] text-[#33251a]">
                كواليس صناعة الحكاية
              </h3>
              <p className="mt-4 font-[family-name:var(--font-body-ar)] text-[17px] leading-[1.85] text-[#33251a]/90">
                بدل أن ترى النتيجة النهائية فقط على يوتيوب، نشاركك هنا رحلة تطور الفكرة: الهوامش الجانبية، المراجع، والزوايا التي نختبرها حتى تنضج القصة.
              </p>
            </div>

            <div className="qz-superr-card">
              <span className="qz-superr-caption !text-[19px]">٠٣ · أفكاركم بتوقيعكم</span>
              <h3 className="mt-3 font-[family-name:var(--font-gelica)] text-[24px] font-semibold leading-[1.52] text-[#33251a]">
                فكرتك قد تصبح دفتراً وحلقة باسمك
              </h3>
              <p className="mt-4 font-[family-name:var(--font-body-ar)] text-[17px] leading-[1.85] text-[#33251a]/90">
                تُحرَّر الدفاتر وتُنشر هنا بواسطة أحمد قاسم فقط؛ أرسل اقتراحك عبر النموذج، ولو أُعجبتني الفكرة وعملنا منها حلقة سيتم نشرها هنا في دفتر خاص مع كتابة اسمك كصاحب الفكرة.
              </p>
            </div>
          </div>
        </section>

        {/* ── ٤. أرشيف كل الدفاتر مع فلاتر الـ 20px Pill Tags ── */}
        <section className="mt-[64px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="qz-superr-caption">تصفّح الرف الكامل</span>
              <h2 className="mt-2 font-[family-name:var(--font-gelica)] text-[34px] font-semibold leading-[1.5] text-[#33251a]">
                جميع دفاتر قاع الأفكار ({filtered.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-3" role="tablist" aria-label="تصنيفات قاع الأفكار">
              {CATEGORIES.map((cat) => {
                const isAct = activeCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isAct}
                    data-active={isAct ? 'true' : undefined}
                    className="qz-superr-tag"
                    onClick={() => {
                      playGlassTap()
                      setActiveCategory(cat)
                    }}
                  >
                    <span>{cat}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((nb, idx) => (
              <div key={nb.id} className="qz-superr-notebook-wrap">
                <div className="mb-3 flex items-center gap-2">
                  <span className="qz-superr-caption !text-[20px]">{nb.handCaption}</span>
                  <CharcoalCurvedArrow flip={idx % 2 === 1} />
                </div>
                <ProductNotebookCard
                  notebook={nb}
                  isLifted={liftedBookId === nb.id}
                  onOpen={handleOpenBook}
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── ٥. شريط الفوتر البرتقالي بعرض الصفحة بالكامل (Footer Brand Band — 56px top corners) ── */}
      <footer className="qz-superr-footer-band">
        <div className="qz-superr-container">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3">
                <Sticker type="bolt" size={44} rotate="-10deg" />
                <Sticker type="heart" size={44} rotate="8deg" />
                <Sticker type="ghost" size={44} rotate="-6deg" />
              </div>
              <h2 className="font-[family-name:var(--font-gelica)] text-[clamp(28px,4vw,42px)] font-semibold leading-[1.52] text-[#2b2723]">
                قاع الأفكار — المكان الذي تبدأ منه كل حكاية في قاسمز.
              </h2>
              <p className="mt-5 font-[family-name:var(--font-body-ar)] text-[18px] leading-[1.85] text-[#2b2723]/88">
                هل لديك فكرة حلقة أو زاوية سينمائية مميّزة؟ أرسلها لأحمد، ولو أُعجبته وتحوّلت لحلقة سيُنشر لها دفتر هنا باسمك.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="qz-superr-btn"
                onClick={() => {
                  playGlassTap()
                  setNewIdeaOpen(true)
                  setGuideOpen(true)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <span>أرسل فكرة حلقة لأحمد!</span>
              </button>
              <Link to="/" className="qz-superr-btn">
                <span>العودة للرئيسية</span>
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#2b2723]/25 pt-6 text-[16px] text-[#2b2723]">
            <span>قاسمز · قاع الأفكار (SuperrBook Edition)</span>
            <span>© {new Date().getFullYear()} جميع الحقوق محفوظة</span>
          </div>
        </div>
      </footer>

      {/* ── الكتاب المفتوح ثلاثي الأبعاد: يرتفع من مكانه ويفتح 180° ثم ينغلق ويرجع لمكانه ── */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence onExitComplete={() => setLiftedBookId(null)}>
            {selectedBook && (() => {
              const bookCover = getCoverPalette(selectedBook.coverStyle)
              const rightPageContent = (
                <div className="qz-book3d-page qz-book3d-page-right" data-lenis-prevent>
                  <div>
                    <div className="flex items-center justify-between gap-3 border-b border-[#2b2723]/15 pb-3">
                      <span className="qz-superr-caption !text-[15px]">
                        {selectedBook.handCaption} · #{selectedBook.rollNo}
                      </span>
                      <span
                        className="inline-flex items-center rounded-full border border-[#2b2723]/30 bg-[#f2ece3] px-2.5 py-1 text-[#2b2723]"
                        aria-hidden="true"
                      >
                        <BrandLogo variant="solid" className="h-3.5 w-auto" />
                      </span>
                    </div>

                    <h2 className="mt-4 font-[family-name:var(--font-gelica)] text-[clamp(22px,2.4vw,28px)] font-semibold leading-[1.52] text-[#33251a]">
                      {selectedBook.title}
                    </h2>

                    {selectedBook.suggestedBy && (
                      <p className="mt-2 inline-block rounded-full border border-[#2b2723]/40 bg-[#f2ece3] px-3 py-0.5 font-[family-name:var(--font-geist)] text-[12px] font-semibold text-[#33251a]">
                        فكرة المتابع: {selectedBook.suggestedBy}
                      </p>
                    )}

                    <p className="qz-superr-body mt-4">{selectedBook.summary}</p>

                    <div className="qz-superr-card mt-5 !p-4">
                      <span className="qz-superr-caption !text-[16px]">اقتباس على الهامش</span>
                      <blockquote className="mt-2 font-[family-name:var(--font-body-ar)] text-[18px] font-medium leading-[1.78] text-[#33251a]">
                        {selectedBook.sketchQuote}
                      </blockquote>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#2b2723]/12 pt-2.5 font-[family-name:var(--font-geist)] text-[12px] text-[#33251a]/65">
                    <span>{selectedBook.category}</span>
                    <span>صفحة ٠١</span>
                  </div>
                </div>
              )
              return (
                <motion.div
                  key={selectedBook.id}
                  role="dialog"
                  aria-modal="false"
                  aria-label={selectedBook.title}
                  data-lenis-prevent
                  className="qz-superr-modal-backdrop"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 1, transition: { duration: 0.98 } }}
                  onClick={handleCloseBook}
                >
                  {/* ستارة ورقية خفيفة ورا الدفتر: الكلام اللي تحت ميتلخبطش مع الصفحات */}
                  <motion.div
                    className="qz-book3d-veil"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.35 } }}
                    exit={{ opacity: 0, transition: { delay: 0.45, duration: 0.45 } }}
                  />
                  <motion.div
                    data-lenis-prevent
                    data-settled={bookSettled ? 'true' : undefined}
                    className="qz-book3d-stage"
                    dir="rtl"
                    initial={{
                      x: originFlight.x,
                      y: originFlight.y,
                      scale: originFlight.scale,
                      rotate: originFlight.rotate,
                      opacity: originFlight.fade ? 0 : 1,
                    }}
                    animate={{
                      x: 0,
                      y: 0,
                      scale: 1,
                      rotate: 0,
                      opacity: 1,
                      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    }}
                    exit={{
                      x: originFlight.x,
                      y: originFlight.y,
                      scale: originFlight.scale,
                      rotate: originFlight.restRotate ?? originFlight.rotate,
                      opacity: originFlight.fade ? 0 : 1,
                      transition: originFlight.fade
                        ? { duration: 0.32, ease: [0.4, 0, 0.2, 1] }
                        : { delay: 0.42, duration: 0.52, ease: [0.4, 0, 0.2, 1] },
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* النصف الأيسر الثابت (الصفحة 02 — الملاحظات والهامش وزر الإغلاق) */}
                    <div
                      className="qz-book3d-base"
                      style={{ backgroundColor: bookCover.backgroundColor }}
                    >
                      <div className="qz-book3d-page qz-book3d-page-left" data-lenis-prevent>
                        <div>
                          <div className="flex items-center justify-between gap-3 border-b border-[#2b2723]/15 pb-3">
                            <h3 className="font-[family-name:var(--font-gelica)] text-[19px] font-semibold leading-[1.5] text-[#33251a]">
                              الملاحظات المسطّرة بالداخل
                            </h3>
                            <button
                              type="button"
                              className="qz-superr-btn !px-3.5 !py-1 !text-[13px]"
                              onClick={handleCloseBook}
                            >
                              <span>إغلاق الدفتر ×</span>
                            </button>
                          </div>

                          <ul className="mt-5 space-y-3.5">
                            {selectedBook.marginNotes.map((note, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2.5 font-[family-name:var(--font-body-ar)] text-[15.5px] leading-[1.82] text-[#33251a]"
                              >
                                <span className="mt-1 inline-grid size-5 shrink-0 place-items-center rounded-full border border-[#2b2723] bg-[#f2ece3] font-[family-name:var(--font-geist)] text-[11px] font-semibold text-[#2b2723]">
                                  {i + 1}
                                </span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-6">
                            <NameLabelSticker
                              name={selectedBook.studentName}
                              classLabel={selectedBook.classLabel}
                              rollNo={selectedBook.rollNo}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#2b2723]/12 pt-2.5 font-[family-name:var(--font-geist)] text-[12px] text-[#33251a]/65">
                          <span>{selectedBook.pages}</span>
                          <span>صفحة ٠٢</span>
                        </div>
                      </div>
                    </div>

                    {/* النصف الأيمن المسطّح 2D بعد الاستقرار — دقة 4K حادة 100% بلا أي بلور */}
                    {bookSettled && (
                      <div
                        className="qz-book3d-right-static"
                        style={{ backgroundColor: bookCover.backgroundColor }}
                      >
                        {rightPageContent}
                      </div>
                    )}

                    {/* الورقة المفصلية 3D: تعمل أثناء حركة الفتح والإغلاق ثم تختفي عند الاستقرار لمنع البلور */}
                    <motion.div
                      className="qz-book3d-leaf"
                      style={{
                        visibility: bookSettled ? 'hidden' : 'visible',
                        pointerEvents: bookSettled ? 'none' : 'auto',
                      }}
                      initial={{ rotateY: 0, z: 2 }}
                      animate={{
                        rotateY: 180,
                        z: 2,
                        // الدفتر بيوصل الأول، وبعدين الغلاف بيتفتح
                        transition: { delay: 0.34, duration: 0.72, ease: [0.3, 0.9, 0.3, 1] },
                      }}
                      exit={{
                        rotateY: 0,
                        z: 2,
                        transition: { delay: 0, duration: 0.46, ease: [0.5, 0, 0.3, 1] },
                      }}
                      onAnimationComplete={(def) => {
                        if (def && def.rotateY === 180) setBookSettled(true)
                      }}
                    >
                      {/* الوجه الأمامي: نفس غلاف الدفتر بالضبط بدون أي اختلاف عند الفتح أو الإغلاق */}
                      <div
                        className="qz-book3d-face qz-book3d-front"
                        style={bookCover}
                        aria-hidden="true"
                      >
                        <span
                          className="qz-superr-pencil"
                          style={{ backgroundColor: selectedBook.pencilColor || '#c86d3b' }}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-block rounded-[20px] border border-[#2b2723] bg-[#faf7f2] px-3 py-0.5 font-[family-name:var(--font-geist)] text-[13px] font-medium text-[#2b2723]">
                              {selectedBook.category}
                            </span>
                            <span className="qz-superr-stamp">
                              <BrandLogo variant="solid" className="h-3.5 w-auto" />
                            </span>
                          </div>

                          <h3 className="mt-5 font-[family-name:var(--font-gelica)] text-[25px] font-semibold leading-[1.52]">
                            {selectedBook.title}
                          </h3>

                          {selectedBook.suggestedBy && (
                            <p className="mt-2 inline-block rounded-full border border-current/35 px-3 py-0.5 font-[family-name:var(--font-geist)] text-[12px] font-semibold">
                              فكرة المتابع: {selectedBook.suggestedBy}
                            </p>
                          )}

                          <p className="mt-3 font-[family-name:var(--font-body-ar)] text-[15px] leading-[1.82] opacity-90">
                            {selectedBook.summary}
                          </p>
                        </div>

                        <div className="mt-6 space-y-3">
                          <NameLabelSticker
                            name={selectedBook.studentName}
                            classLabel={selectedBook.classLabel}
                            rollNo={selectedBook.rollNo}
                          />
                          <div className="flex items-center justify-between font-[family-name:var(--font-geist)] text-[13px] font-medium opacity-90">
                            <span>{selectedBook.pages}</span>
                            <span className="underline underline-offset-4">افتح الدفتر ←</span>
                          </div>
                        </div>
                      </div>

                      {/* الوجه الخلفي: الصفحة اليمنى أثناء الانقلاب 3D */}
                      <div
                        className="qz-book3d-face qz-book3d-back"
                        style={{ backgroundColor: bookCover.backgroundColor }}
                      >
                        {rightPageContent}
                      </div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              )
            })()}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}
