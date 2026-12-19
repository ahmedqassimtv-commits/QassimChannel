/* ══ roll() من EffectDraft ══════════════════════════════════════════════
   الكلام بيلف حرف حرف لنسخة جديدة لما الماوس يعدّي. الحروف العربي بتتقسم
   هي كمان، وكل حرف متثبّت في شكله الموصول بـ ZWJ، فالكلمة تفضل مقروءة
   موصولة وكل حرف بيتحرك لوحده. الكلام اللاتيني (أسامي) بيفضل قطعة واحدة. */

const AR_DUAL = new Set('بتثجحخسشصضطظعغفقكلمنهيىئـپچژگکی')
const AR_MARK = /[\u064B-\u065F\u0670]/
const AR_MARK_G = /[\u064B-\u065F\u0670]/g
const HARAKAT = /[\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652]+$/
const isAr = (c) => c >= '\u0600' && c <= '\u06FF'
const lat = (u) => !!u && /[A-Za-z0-9.]/.test(u[0])

function arUnits(text) {
  const units = []
  for (const ch of text) {
    const last = units[units.length - 1]
    if (AR_MARK.test(ch) && units.length) units[units.length - 1] += ch
    else if (last && 'اأإآ'.includes(ch) && last.replace(HARAKAT, '') === 'ل') units[units.length - 1] += ch
    else units.push(ch)
  }
  const merged = []
  for (const u of units) {
    if (merged.length && lat(u) && lat(merged[merged.length - 1])) merged[merged.length - 1] += u
    else if (merged.length > 1 && lat(u) && merged[merged.length - 1] === ' ' && lat(merged[merged.length - 2])) {
      merged.pop()
      merged[merged.length - 1] += ' ' + u
    } else merged.push(u)
  }
  return merged
}

export function rollParts(text) {
  if (!/[\u0600-\u06FF]/.test(text)) {
    return { ar: false, parts: [...text].map((ch, i) => ({ i, c: ch === ' ' ? '\u00a0' : ch, lt: false })) }
  }
  const ZWJ = '\u200d'
  const units = arUnits(text)
  const parts = units.map((u, i) => {
    if (u === ' ') return { i, c: '\u00a0', lt: false }
    if (!isAr(u[0])) return { i, c: u, lt: true }
    const prev = i ? units[i - 1] : ''
    const nxt = units[i + 1] || ''
    const prevBase = prev.replace(AR_MARK_G, '')
    const before = !!prev && AR_DUAL.has(prevBase[prevBase.length - 1])
    let after = AR_DUAL.has(u[0]) && !!nxt && isAr(nxt[0])
    if (u.replace(AR_MARK_G, '').length > 1) after = false // لام ألف: بيتوصل من قدام بس
    return { i, c: (before ? ZWJ : '') + u + (after ? ZWJ : ''), lt: false }
  })
  return { ar: true, parts }
}

export default function Roll({ children }) {
  const text = String(children)
  const { ar, parts } = rollParts(text)
  return (
    <span className={`roll ch${ar ? ' ar' : ''}`}>
      <span className="sr">{text}</span>
      <span className="cs" aria-hidden="true">
        {parts.map((p) => (
          <span key={p.i} className={`c${p.lt ? ' lt' : ''}`} style={{ '--i': p.i }} data-c={p.c}>
            {p.c}
          </span>
        ))}
      </span>
    </span>
  )
}
