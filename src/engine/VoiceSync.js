/* ══ VoiceSync — قاسم بيتكلم بصوت المتصفح، والبُق ماشي مع كل كلمة ══════════
   من غير تسجيلات: النطق من Web Speech API بصوت عربي (مصري لو متاح).
   - كل كلمة بتتحوّل لسلسلة «أشكال بُق» من حروفها:
       مفتوح (ا أ إ آ ى ع ح ه ة غ خ)، مدوّر (و ؤ ض ظ ق)،
       عريض (ي ئ س ش ز ص ث ذ ت د ط ن ل ر ك ج)، مقفول (م ب ف).
   - المتصفح بيبعت حدث boundary مع بداية كل كلمة: بنشغّل أشكال الكلمة دي
     على طول مدتها المتوقعة، وبنظبط السرعة من الفرق الحقيقي بين الكلمات.
   - لو الصوت مش بيبعت boundary (بعض الأصوات)، أو مفيش صوت عربي، أو
     المتصفح منع الصوت: توقيت محسوب لنفس الأشكال، فالبُق برضه ماشي مع الكلام.
   onViseme({ level, round, wide }) كل فريم، onWord(i) مع كل كلمة. */

const OPEN = new Set('اأإآىعحهةغخ')
const ROUND = new Set('وؤضظق')
const WIDE = new Set('يئسشزصثذتدطنلركج')
const CLOSED = new Set('مبف')
const MARKS = /[\u064B-\u0652\u0670\u0640]/g // التشكيل والتطويل

function shapeOf(ch) {
  if (CLOSED.has(ch)) return { level: 0.06, round: 0.1, wide: 0.05 }
  if (OPEN.has(ch)) return { level: 0.85, round: 0.05, wide: 0.15 }
  if (ROUND.has(ch)) return { level: 0.5, round: 0.85, wide: 0 }
  if (WIDE.has(ch)) return { level: 0.36, round: 0, wide: 0.75 }
  if (/[0-9٠-٩a-z]/i.test(ch)) return { level: 0.5, round: 0.2, wide: 0.4 }
  return null
}

/* أشكال الكلمة: كل حرف ليه شكل، وحرف المد بعد ساكن بيطوّل الفتحة */
export function visemesOf(word) {
  const clean = String(word).replace(MARKS, '')
  const seq = []
  for (const ch of clean) {
    const s = shapeOf(ch)
    if (!s) continue
    const prev = seq[seq.length - 1]
    if (prev && prev.level === s.level && prev.round === s.round) prev.w += 1
    else seq.push({ ...s, w: 1 })
  }
  if (!seq.length) seq.push({ level: 0.3, round: 0, wide: 0.3, w: 1 })
  return seq
}

let cachedVoice
function arabicVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  if (cachedVoice !== undefined && cachedVoice) return cachedVoice
  const voices = window.speechSynthesis.getVoices()
  cachedVoice =
    voices.find((v) => /^ar[-_]EG/i.test(v.lang)) ||
    voices.find((v) => /^ar[-_]SA/i.test(v.lang)) ||
    voices.find((v) => /^ar/i.test(v.lang)) ||
    null
  return cachedVoice
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = undefined
    arabicVoice()
  })
}

export const hasArabicVoice = () => Boolean(arabicVoice())

const MS_PER_LETTER = 78 // متوسط تقريبي للعربي بسرعة 1.0

export function speakSynced(text, { muted = false, rate = 1.0, onStart, onWord, onViseme, onEnd } = {}) {
  const words = String(text).split(/\s+/).filter(Boolean)
  const plans = words.map((w) => {
    const seq = visemesOf(w)
    const letters = seq.reduce((n, s) => n + s.w, 0)
    return { seq, letters }
  })
  // بداية كل كلمة في النص (لمطابقة charIndex من المتصفح)
  const starts = []
  {
    let at = 0
    const src = String(text)
    for (const w of words) {
      const i = src.indexOf(w, at)
      starts.push(i < 0 ? at : i)
      at = (i < 0 ? at : i) + w.length
    }
  }

  let stopped = false
  let raf = 0
  let msPerLetter = MS_PER_LETTER / rate
  let cur = null // { i, t0, dur }
  let lastBoundaryAt = 0
  let lastBoundaryIdx = -1
  let fallbackTimer = 0
  let gotBoundary = false
  let started = false
  let simulated = false
  let simT0 = 0
  const timers = []

  const beginWord = (i, now = performance.now()) => {
    if (i < 0 || i >= words.length) return
    // نظبط السرعة من الوقت الحقيقي اللي الكلمة اللي فاتت خدته
    if (lastBoundaryIdx >= 0 && i > lastBoundaryIdx && !simulated) {
      const spent = now - lastBoundaryAt
      const letters = plans.slice(lastBoundaryIdx, i).reduce((n, p) => n + p.letters + 1.2, 0)
      const measured = spent / Math.max(1, letters)
      if (measured > 25 && measured < 260) msPerLetter = msPerLetter * 0.6 + measured * 0.4
    }
    lastBoundaryAt = now
    lastBoundaryIdx = i
    cur = { i, t0: now, dur: plans[i].letters * msPerLetter }
    onWord?.(i)
  }

  const frame = (now) => {
    if (stopped) return
    if (simulated) {
      // توقيت محسوب: الكلمة الجاية بتبدأ بعد الحالية + وقفة قصيرة
      const elapsed = now - simT0
      let t = 0
      let idx = -1
      for (let k = 0; k < plans.length; k++) {
        const d = plans[k].letters * msPerLetter + msPerLetter * 1.2
        if (elapsed < t + d) {
          idx = k
          break
        }
        t += d
      }
      if (idx === -1) {
        onViseme?.({ level: 0, round: 0, wide: 0 })
        finish()
        return
      }
      if (!cur || cur.i !== idx) {
        cur = { i: idx, t0: simT0 + t, dur: plans[idx].letters * msPerLetter }
        onWord?.(idx)
      }
    }
    if (cur) {
      const p = (now - cur.t0) / cur.dur
      if (p >= 1) {
        onViseme?.({ level: 0.04, round: 0, wide: 0 }) // وقفة بين الكلمات
      } else {
        const plan = plans[cur.i]
        let pos = p * plan.letters
        let s = plan.seq[plan.seq.length - 1]
        for (const v of plan.seq) {
          if (pos < v.w) {
            s = v
            break
          }
          pos -= v.w
        }
        // نَفَس صغير جوه الحرف: الفتحة بتعلى وتنزل
        const pulse = 0.82 + 0.18 * Math.sin(Math.min(1, pos / s.w) * Math.PI)
        onViseme?.({ level: s.level * pulse, round: s.round, wide: s.wide })
      }
    }
    raf = requestAnimationFrame(frame)
  }

  let ended = false
  const finish = () => {
    if (ended) return
    ended = true
    cancelAnimationFrame(raf)
    window.clearTimeout(fallbackTimer)
    onViseme?.({ level: 0, round: 0, wide: 0 })
    onEnd?.()
  }

  const simulate = () => {
    if (stopped || simulated) return
    simulated = true
    if (!started) {
      started = true
      onStart?.()
    }
    simT0 = performance.now()
    cur = null
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(frame)
  }

  const voice = muted ? null : arabicVoice()
  if (!voice) {
    simulate()
  } else {
    const synth = window.speechSynthesis
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.pitch = 1
    u.onstart = () => {
      if (stopped) return
      started = true
      onStart?.()
      beginWord(0)
      raf = requestAnimationFrame(frame)
      // الصوت ده مش بيبعت حدود الكلمات؟ نكمل بتوقيت محسوب من نفس اللحظة
      fallbackTimer = window.setTimeout(() => {
        if (!gotBoundary && !stopped) {
          simulated = true
          simT0 = performance.now() - plans[0].letters * msPerLetter * 0.6
        }
      }, 650)
    }
    u.onboundary = (e) => {
      if (stopped || (e.name && e.name !== 'word')) return
      gotBoundary = true
      let i = starts.findIndex((s, k) => e.charIndex >= s && (k === starts.length - 1 || e.charIndex < starts[k + 1]))
      if (i < 0) i = Math.min(words.length - 1, lastBoundaryIdx + 1)
      if (i !== lastBoundaryIdx) beginWord(i)
    }
    u.onend = () => !stopped && finish()
    u.onerror = (e) => {
      if (stopped) return
      // المتصفح منع النطق (مثلًا قبل أي ضغطة من الزائر): نكمّل كتابة بتوقيت محسوب
      if (e.error !== 'interrupted' && e.error !== 'canceled') simulate()
    }
    synth.cancel()
    synth.speak(u)
    // بعض المتصفحات بتسكت من غير ما تقول: لو مبدأش خلال ثانية ونص نكمّل محاكاة
    timers.push(window.setTimeout(() => !started && !stopped && simulate(), 1500))
  }

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    window.clearTimeout(fallbackTimer)
    timers.forEach((t) => window.clearTimeout(t))
    if (voice) window.speechSynthesis.cancel()
    onViseme?.({ level: 0, round: 0, wide: 0 })
  }
}
