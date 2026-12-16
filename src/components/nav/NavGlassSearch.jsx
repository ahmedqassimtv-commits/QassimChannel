import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { X } from 'lucide-react'
import { GlassSearch } from '../liquid-glass/glass-search'

/* ══ بحث الزجاج (Liquid Glass UI · GlassSearch) ══════════════════════
   بيظهر مكان النافبار بالظبط (والنافبار بيختفي) لما تدوس «بحث» أو Ctrl+K أو /. كل نوع محتوى «طبقة»:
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

const NavGlassSearch = forwardRef(function NavGlassSearch({ index, top, width, query = '', onPick, onClose, onReady }, ref) {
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

  // أول ما يظهر: بيقول للنافبار يختفي، والخانة بتاخد الفوكس
  useEffect(() => {
    onReady?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const t = window.setTimeout(() => {
      const input = wrapRef.current?.querySelector('input')
      if (!input) return
      input.focus()
      // قاسم الافتراضي فتح البحث بكلمة: نكتبها في الخانة كأن الزائر كتبها
      if (query) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, query)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }, 30)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={(el) => {
        wrapRef.current = el
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
      }}
      className="qz-glass-search-pop"
      style={{ top, width }}
      dir="rtl"
    >
      <GlassSearch
        arrive
        label="بحث في منصة قاسمز"
        placeholder="ابحث في الأقسام، الفيديوهات، المقالات..."
        empty="مفيش نتايج"
        layers={layers}
        limit={8}
        className="min-w-0 flex-1"
        onAction={(item) => onPick(byValue.get(item.value))}
      />
      <button type="button" className="qz-glass-search-close" aria-label="إغلاق البحث" onClick={onClose}>
        <X className="size-[18px]" aria-hidden="true" />
      </button>
    </div>
  )
})

export default NavGlassSearch
