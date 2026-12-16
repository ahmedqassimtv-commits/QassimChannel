import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { GlassSearch } from '../liquid-glass/glass-search'

/* ══ بحث الزجاج (Liquid Glass UI · GlassSearch) ══════════════════════
   بيظهر تحت النافبار لما تدوس «بحث» أو Ctrl+K أو /. كل نوع محتوى «طبقة»:
   لو سبت الخانة فاضية ثانيتين، الطبقات بتطلع منها كنقط زجاج، تدوس على
   واحدة فتدوّر فيها لوحدها. ولما تكتب، الخانة بتكبر لتحت وتعرض النتايج.
   بيتحمّل لوحده بس أول مرة حد يفتح البحث. */

const normalizeAr = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')

const NavGlassSearch = forwardRef(function NavGlassSearch({ index, top, onPick }, ref) {
  const wrapRef = useRef(null)

  // نفس الفهرس القديم، متقسّم طبقات حسب النوع
  const { layers, byValue } = useMemo(() => {
    const groups = new Map()
    const map = new Map()
    index.forEach((item, i) => {
      const value = `${i}`
      map.set(value, item)
      if (!groups.has(item.group)) groups.set(item.group, { icon: item.icon, items: [] })
      const Icon = item.icon
      groups.get(item.group).items.push({
        value,
        label: item.title,
        description: item.sub,
        icon: Icon ? <Icon /> : undefined,
        // البحث بيتجاهل التشكيل والهمزات والتاء المربوطة
        keywords: [normalizeAr(item.title), normalizeAr(item.sub), item.extra ?? ''].filter(
          Boolean,
        ),
      })
    })
    const list = [...groups.entries()].map(([label, g]) => {
      const Icon = g.icon
      return { value: label, label, icon: Icon ? <Icon /> : undefined, items: g.items }
    })
    return { layers: list, byValue: map }
  }, [index])

  // الخانة بتاخد الفوكس أول ما تظهر
  useEffect(() => {
    const t = window.setTimeout(() => wrapRef.current?.querySelector('input')?.focus(), 30)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div
      ref={(el) => {
        wrapRef.current = el
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
      }}
      className="qz-glass-search-pop"
      style={{ top }}
      dir="rtl"
    >
      <GlassSearch
        arrive
        label="بحث في منصة قاسمز"
        placeholder="ابحث في الأقسام، الفيديوهات، المقالات..."
        empty="مفيش نتايج"
        layers={layers}
        limit={8}
        className="w-full"
        onAction={(item) => onPick(byValue.get(item.value))}
      />
    </div>
  )
})

export default NavGlassSearch
