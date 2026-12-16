import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  Clapperboard,
  FileText,
  Heart,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  Star,
  Video,
} from 'lucide-react'
import {
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassCard,
  GlassSlideToConfirm,
  GlassTabs,
} from '../components/liquid-glass'
import { GlassSearch } from '../components/liquid-glass/glass-search'
import { GlassSelect } from '../components/liquid-glass/glass-select'
import { RangeSlider } from '../components/liquid-glass/controls/RangeSlider'
import { Switch } from '../components/liquid-glass/controls/Switch'
import { Checkbox } from '../components/liquid-glass/controls/Checkbox'
import { videos } from '../data/videos.js'
import { reviews } from '../data/reviews.js'
import { articles } from '../data/articles.js'
import { YOUTUBE_CONFIG } from '../data/youtubeConfig.js'
import { THEME_META, useTheme } from '../utils/theme.js'

/* ══ مختبر الزجاج (/lab) ══════════════════════════════════════════════
   صفحة تجربة مخفية: شاشة مشاهدة كاملة مبنية بمكوّنات Liquid Glass UI
   (github.com/bilalgursen/liquid-glass، MIT) على قواعد دليل «Building a screen»:
   - الزجاج على الأدوات بس، واللوحات عناصر عادية بخلفية وحدود.
   - كل صف بارتفاع واحد: شريط علوي 48px (فيه بحث)، وصف التشغيل 40px.
   - 8px بين أدوات الصف، 12px بين الصفوف واللوحات، 16px جوه اللوحة.
   - أيقونات للأفعال (تشغيل، السابق…) وكلمات للاختيارات (التابات، الزر الأساسي).
   - زر GlassActionButton واحد في الشاشة.
   ملفات المكتبة في src/components/liquid-glass منسوخة زي ما هي ومش بتتعدل.
   مش موجودة في القائمة ولا في الـ sitemap، وعليها noindex. */

// mqdefault و maxresdefault بنسبة 16:9 من غير شرايط سودا (hqdefault فيها شرايط)
const ytThumb = (id, size = 'mqdefault') => `https://i.ytimg.com/vi/${id}/${size}.jpg`
const unsplash = (id, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`

const LIBRARY = [
  ...videos.map((v) => ({
    id: v.id,
    kind: v.type === 'short' ? 'shorts' : 'episodes',
    kindLabel: v.type === 'short' ? 'لقطة قصيرة' : v.category,
    title: v.title,
    summary: v.summary,
    date: v.date,
    thumb: ytThumb(v.youtubeId),
    cover: ytThumb(v.youtubeId, 'maxresdefault'),
  })),
  ...reviews.map((r) => ({
    id: r.id,
    kind: 'verdict',
    kindLabel: `${r.mediaType} · ${r.year}`,
    title: r.titleAr,
    summary: r.verdict,
    date: r.date,
    rating: r.rating,
    thumb: unsplash(r.imageId, 240),
    cover: unsplash(r.imageId),
  })),
]

const TABS = [
  { value: 'all', label: 'الكل' },
  { value: 'episodes', label: 'حلقات' },
  { value: 'shorts', label: 'شورتس' },
  { value: 'verdict', label: 'الفِردِكت' },
]

const QUALITY = [
  { value: 'auto', label: 'تلقائي' },
  { value: '2160', label: '4K' },
  { value: '1080', label: '1080p' },
  { value: '720', label: '720p' },
  { value: '480', label: '480p' },
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function Panel({ title, children, className = '' }) {
  return (
    <section
      className={`min-h-0 overflow-auto rounded-2xl border border-[color:var(--qz-line)] bg-[rgb(var(--qz-ink-rgb)/0.72)] p-4 backdrop-blur-md ${className}`}
    >
      {title && (
        <h2 className="mb-3 text-sm font-semibold text-[color:var(--qz-text-2)]">{title}</h2>
      )}
      {children}
    </section>
  )
}

function Row({ label, children }) {
  // التسمية على الحافة الأولى والقيمة على الحافة التانية، زي ما الدليل بيقول
  return (
    <div className="flex min-h-12 items-center justify-between gap-3">
      <span className="text-sm text-[color:var(--qz-text)]">{label}</span>
      {children}
    </div>
  )
}

export default function LiquidLab() {
  const theme = useTheme()
  const accent = THEME_META[theme]?.accent ?? '#8EF0D2'

  const [tab, setTab] = useState('all')
  const [currentId, setCurrentId] = useState(LIBRARY[0].id)
  const [playing, setPlaying] = useState(false)
  const [quality, setQuality] = useState('auto')
  const [autoplay, setAutoplay] = useState(true)
  const [captions, setCaptions] = useState(false)
  const [volume, setVolume] = useState(70)
  const [showShorts, setShowShorts] = useState(true)

  // المكتبة بتستخدم dark: من Tailwind، وفي الموقع ده متعرّف على كلاس .dark.
  // الموقع داكن دايماً، فبنحط الكلاس طول ما الصفحة مفتوحة (والقوائم اللي بتطلع في portal بتاخده كمان).
  useEffect(() => {
    const root = document.documentElement
    const had = root.classList.contains('dark')
    root.classList.add('dark')
    return () => {
      if (!had) root.classList.remove('dark')
    }
  }, [])

  const list = useMemo(
    () =>
      LIBRARY.filter(
        (i) => (tab === 'all' || i.kind === tab) && (showShorts || i.kind !== 'shorts'),
      ),
    [tab, showShorts],
  )
  const index = LIBRARY.findIndex((i) => i.id === currentId)
  const current = LIBRARY[index] ?? LIBRARY[0]
  const go = (step) => setCurrentId(LIBRARY[(index + step + LIBRARY.length) % LIBRARY.length].id)

  const layers = useMemo(
    () => [
      {
        value: 'videos',
        label: 'الفيديوهات',
        icon: <Video />,
        items: videos.map((v) => ({ value: v.id, label: v.title, description: v.category })),
      },
      {
        value: 'verdict',
        label: 'الفِردِكت',
        icon: <Clapperboard />,
        items: reviews.map((r) => ({
          value: r.id,
          label: r.titleAr,
          description: `${r.mediaType} · ${r.year}`,
          keywords: [r.title],
        })),
      },
      {
        value: 'articles',
        label: 'المقالات',
        icon: <FileText />,
        items: articles.map((a) => ({ value: a.slug, label: a.title, description: a.category })),
      },
    ],
    [],
  )

  const onSearch = (item, layer) => {
    if (layer.value === 'articles') return
    setTab('all')
    setCurrentId(item.value)
  }

  return (
    <div
      className="qz-lab grid min-h-dvh gap-3 px-3 pb-3 pt-24 lg:h-dvh lg:grid-rows-[auto_minmax(0,1fr)] lg:pt-28"
      dir="rtl"
    >
      {/* ── الشريط العلوي: صف 48px لأن فيه بحث. الاسم في طرف، والأفعال في الطرف التاني، والبحث في النص ── */}
      <header className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
        <GlassButton asChild size="lg" className="w-12 !px-0" aria-label="ارجع للموقع">
          <Link to="/">
            <ArrowRight />
          </Link>
        </GlassButton>
        <div className="me-auto leading-tight lg:me-0">
          <p className="text-base font-bold text-[color:var(--qz-text)]">مختبر الزجاج</p>
          <p className="text-xs text-[color:var(--qz-text-3)]">صفحة تجربة · Liquid Glass UI</p>
        </div>
        <GlassSearch
          label="بحث في قاسمز"
          placeholder="دوّر على حلقة، فيلم، أو مقال"
          empty="مفيش نتايج"
          layers={layers}
          limit={6}
          onAction={onSearch}
          className="order-last w-full lg:order-none lg:mx-auto lg:w-[26rem]"
        />
        <GlassButton size="lg" className="w-12 !px-0" aria-label="مشاركة" icon={<Share2 />} />
        <GlassButton
          size="lg"
          material="tinted"
          className="bg-[color:var(--qz-mint)] text-[color:var(--qz-ink)]"
          asChild
        >
          <a href={YOUTUBE_CONFIG.channelUrl} target="_blank" rel="noopener noreferrer">
            اشترك
          </a>
        </GlassButton>
      </header>

      {/* ── تلات أعمدة: المكتبة · المعاينة · الإعدادات. كل عمود بيمرّر جوّاه ── */}
      <div className="grid min-h-0 gap-3 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
        <Panel title="المكتبة" className="order-2 lg:order-none">
          <GlassTabs
            aria-label="نوع المحتوى"
            options={TABS}
            value={tab}
            onValueChange={(v) => v && setTab(v)}
            highlightClassName="bg-[color:var(--qz-moss)]"
            className="w-full"
          />
          <ul className="mt-3 grid gap-1.5">
            {list.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  data-qz-silent
                  onClick={() => setCurrentId(item.id)}
                  aria-current={item.id === current.id ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl p-2 text-start transition-colors ${
                    item.id === current.id
                      ? 'bg-[rgb(var(--qz-mint-rgb)/0.1)]'
                      : 'hover:bg-[rgb(var(--qz-mint-rgb)/0.05)]'
                  }`}
                >
                  <img
                    src={item.thumb}
                    alt=""
                    loading="lazy"
                    className="aspect-video w-20 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[color:var(--qz-text)]">
                      {item.title}
                    </span>
                    <span className="block truncate text-xs text-[color:var(--qz-text-3)]">
                      {item.kindLabel}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {!list.length && (
              <li className="p-3 text-sm text-[color:var(--qz-text-3)]">مفيش حاجة هنا.</li>
            )}
          </ul>
        </Panel>

        {/* ── المعاينة: الصورة تحت، وكارت زجاج فوقها بيعكسها ── */}
        <section className="order-1 grid min-h-[420px] gap-3 lg:order-none lg:min-h-0 lg:grid-rows-[minmax(0,1fr)_auto]">
          <div
            className="relative min-h-[320px] overflow-hidden rounded-2xl bg-cover bg-center"
            // لون ثابت تحت الصورة: صور يوتيوب مش بتسمح للزجاج يقراها (CORS)، فالكارت بيعكس اللون ده بدل خلفية الموقع
            style={{ backgroundImage: `url("${current.cover}")`, backgroundColor: 'var(--qz-ink)' }}
          >
            <div
              className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent"
              aria-hidden="true"
            />
            <GlassCard
              className="absolute bottom-4 start-4 end-4 p-4 sm:end-auto sm:w-[22rem]"
              tint={0.55}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold opacity-70">{current.kindLabel}</p>
                {current.date >= '2025-02-01' && (
                  <GlassBadge className="shrink-0 bg-[color:var(--qz-mint)] text-[color:var(--qz-ink)]">
                    جديد
                  </GlassBadge>
                )}
              </div>
              <p className="mt-1 text-lg font-bold">{current.title}</p>
              <p className="mt-1 line-clamp-2 text-sm opacity-80">{current.summary}</p>
              {current.rating && (
                <p className="mt-2 flex items-center gap-1 text-sm font-semibold">
                  <Star className="size-4" aria-hidden="true" />
                  {current.rating} / 10
                </p>
              )}
            </GlassCard>
          </div>

          {/* صف التشغيل: 40px، أيقونات لأفعال التشغيل، والزر الأساسي كلمة */}
          <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-between">
            <GlassButtonGroup aria-label="التشغيل">
              <GlassButtonGroupItem aria-label="السابق" onClick={() => go(-1)}>
                <SkipForward />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause /> : <Play />}
              </GlassButtonGroupItem>
              <GlassButtonGroupItem aria-label="التالي" onClick={() => go(1)}>
                <SkipBack />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
            <GlassButtonGroup aria-label="تفاعل">
              <GlassButtonGroupItem aria-label="إعجاب">
                <Heart />
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem aria-label="مشاركة" disabled>
                <Share2 />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
            {/* الزر بيرسم النقطة الزجاجية على يمين الكلمة، فبنثبّت اتجاهه LTR عشان الكلمة ماتتقصّش */}
            <div dir="ltr">
              <GlassActionButton
                material="tinted"
                className="bg-[color:var(--qz-mint)] text-[color:var(--qz-ink)]"
                icon={<Bookmark />}
                pendingLabel="بنحفظ"
                successLabel="اتحفظت"
                resetKey={current.id}
                onAction={() => wait(1100)}
              >
                أضف لقائمتي
              </GlassActionButton>
            </div>
          </div>
        </section>

        <Panel title="إعدادات المشاهدة" className="order-3 lg:order-none">
          <div className="grid gap-3">
            <GlassSelect
              label="الجودة"
              options={QUALITY}
              value={quality}
              onValueChange={(v) => v && setQuality(v)}
              className="w-full"
            />
            <Row label="تشغيل تلقائي">
              <Switch
                label=""
                checked={autoplay}
                onChange={setAutoplay}
                color={accent}
                theme="dark"
              />
            </Row>
            <Row label="الترجمة">
              <Switch
                label=""
                checked={captions}
                onChange={setCaptions}
                color={accent}
                theme="dark"
              />
            </Row>
            <Row label="اعرض الشورتس في المكتبة">
              <Checkbox label="" checked={showShorts} onChange={setShowShorts} color={accent} />
            </Row>
            <div>
              <Row label="الصوت">
                <span className="qz-num text-sm text-[color:var(--qz-text-2)]">{volume}%</span>
              </Row>
              {/* المنزلق بيترسم من الشمال لليمين، فبنثبّت اتجاهه عشان السحب يطابق الرسم */}
              <div dir="ltr">
                <RangeSlider
                  label=""
                  showValue={false}
                  value={volume}
                  onChange={setVolume}
                  color={accent}
                  theme="dark"
                />
              </div>
            </div>
            <div className="mt-3 border-t border-[color:var(--qz-line)] pt-4">
              <p className="mb-3 text-sm text-[color:var(--qz-text-2)]">
                النشرة الأسبوعية: حلقة جديدة كل أسبوع في بريدك.
              </p>
              <div dir="ltr">
                <GlassSlideToConfirm
                  size="md"
                  pendingLabel="بنسجّلك"
                  successLabel="اتسجلت"
                  resetAfter={2600}
                  fillClassName="bg-[color:var(--qz-mint)] text-[color:var(--qz-ink)]"
                  onConfirm={() => wait(1300)}
                >
                  اسحب للاشتراك
                </GlassSlideToConfirm>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
