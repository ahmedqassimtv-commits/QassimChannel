/* ══ مواعيد عرض الحلقات (بتظهر في آخر الفوتر) ═══════════════════════════
   ⚠️ دي مواعيد مبدئية: عدّلها بالمواعيد الحقيقية للقناة.
   dow: يوم الأسبوع (0 الأحد … 6 السبت)، h و m: الساعة والدقيقة بتوقيت القاهرة.
   الفوتر بيحسب منها «الحلقة الجاية بعد قد إيه» لوحده. */

export const SCHEDULE = [
  { what: 'حلقة جديدة', day: 'الخميس', dow: 4, h: 20, m: 0 },
  { what: 'لقطة قصيرة', day: 'الإثنين', dow: 1, h: 18, m: 0 },
  { what: 'لقطة قصيرة', day: 'السبت', dow: 6, h: 18, m: 0 },
  { what: 'أون إير', day: 'كل يوم', dow: null },
]

const pad = (n) => String(n).padStart(2, '0')
export const timeLabel = (e) => {
  if (e.h == null) return 'طول اليوم'
  const h12 = e.h % 12 || 12
  return `${h12}:${pad(e.m)} ${e.h < 12 ? 'ص' : 'م'}`
}

// الوقت دلوقتي بتوقيت القاهرة (يوم الأسبوع، والدقايق من أول اليوم)
function cairoNow() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t) => parts.find((p) => p.type === t)?.value
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { dow, min: +get('hour') * 60 + +get('minute') }
}

// أقرب حلقة جاية: { e, mins }
export function nextEpisode() {
  const now = cairoNow()
  let best = null
  for (const e of SCHEDULE) {
    if (e.dow == null || e.what !== 'حلقة جديدة') continue
    let d = (e.dow - now.dow + 7) % 7
    let mins = d * 1440 + (e.h * 60 + e.m) - now.min
    if (mins <= 0) mins += 7 * 1440
    if (!best || mins < best.mins) best = { e, mins }
  }
  return best
}
