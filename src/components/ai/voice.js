/* ══ صوت قاسم المسجّل + تحليله لحظة بلحظة ════════════════════════════
   بيشغّل التسجيل ويقيس كل فريم:
     level  علو الصوت       → فتحة البُق
     round  ثقل الصوت (غليظ) → «أو»
     wide   حدّة الصوت       → «إي»
   فالبُق بيمشي مع الكلام نفسه بالظبط، مش مع توقيت متخمّن.

   سفاري والموبايل مش بيسمحوا بالصوت غير بعد ضغطة من الزائر:
   unlockVoice() بتتنادى مع ضغطة فتح اللوح، وبعدها أي تسجيل بيشتغل. */

import { assetUrl } from '../../utils/assets.js'

let ctx = null

function audioContext() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  return ctx
}

export function unlockVoice() {
  const c = audioContext()
  if (!c) return
  if (c.state === 'suspended') c.resume().catch(() => {})
  // صوت فاضي جوه الضغطة نفسها: كده سفاري بيفتح الصوت لباقي الجلسة
  try {
    const b = c.createBuffer(1, 1, 22050)
    const s = c.createBufferSource()
    s.buffer = b
    s.connect(c.destination)
    s.start(0)
  } catch {
    /* ignore */
  }
}

export const voiceUrl = (name) => assetUrl(`/avatar/voice/${name}.m4a`)

// تحميل مسبق خفيف للتسجيلات عشان مايبقاش فيه تأخير أول ما يتكلم
const preloaded = new Map()
export function preloadVoice(name) {
  if (!name || preloaded.has(name) || typeof window === 'undefined') return
  const a = new Audio()
  a.preload = 'auto'
  a.src = voiceUrl(name)
  preloaded.set(name, a)
}

/**
 * يشغّل تسجيل ويستدعي onFrame({ level, round, wide, t, duration }) كل فريم.
 * بيرجع دالة إيقاف. لو التشغيل اتمنع أو فشل، onError بتتنادى (والمتصل يرجع للمحاكاة).
 */
export function playVoice(name, { onStart, onFrame, onEnd, onError } = {}) {
  const c = audioContext()
  const audio = new Audio()
  audio.preload = 'auto'
  audio.src = voiceUrl(name)
  audio.crossOrigin = 'anonymous'
  let raf = 0
  let stopped = false
  let analyser = null
  let source = null
  let time = null
  let freq = null

  if (c) {
    try {
      source = c.createMediaElementSource(audio)
      analyser = c.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.2
      source.connect(analyser)
      analyser.connect(c.destination)
      time = new Float32Array(analyser.fftSize)
      freq = new Uint8Array(analyser.frequencyBinCount)
    } catch {
      analyser = null
    }
  }

  const binHz = c ? c.sampleRate / 1024 : 43
  const band = (lo, hi) => {
    let s = 0
    const a = Math.max(1, Math.floor(lo / binHz))
    const b = Math.min(freq.length - 1, Math.ceil(hi / binHz))
    for (let i = a; i <= b; i++) s += freq[i]
    return s / (b - a + 1)
  }

  const tick = () => {
    if (stopped) return
    let level = 0
    let round = 0
    let wide = 0
    if (analyser) {
      analyser.getFloatTimeDomainData(time)
      let sum = 0
      for (let i = 0; i < time.length; i++) sum += time[i] * time[i]
      const rms = Math.sqrt(sum / time.length)
      const db = 20 * Math.log10(rms + 1e-6)
      level = Math.max(0, Math.min(1, (db + 46) / 28))
      analyser.getByteFrequencyData(freq)
      const low = band(180, 650)
      const mid = band(900, 2200)
      const high = band(2600, 6500)
      const tot = low + mid + high + 1
      round = Math.max(0, Math.min(1, (low / tot - 0.42) * 3.2))
      wide = Math.max(0, Math.min(1, (high / tot - 0.16) * 4))
    }
    onFrame?.({ level, round, wide, t: audio.currentTime, duration: audio.duration || 0 })
    raf = requestAnimationFrame(tick)
  }

  const finish = () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(raf)
    try {
      source?.disconnect()
      analyser?.disconnect()
    } catch {
      /* ignore */
    }
    onEnd?.()
  }

  audio.addEventListener('ended', finish)
  audio.addEventListener('error', () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(raf)
    onError?.()
  })
  if (c?.state === 'suspended') c.resume().catch(() => {})
  audio
    .play()
    .then(() => {
      if (stopped) return
      onStart?.()
      raf = requestAnimationFrame(tick)
    })
    .catch(() => {
      if (stopped) return
      stopped = true
      onError?.()
    })

  return () => {
    if (stopped) return
    stopped = true
    cancelAnimationFrame(raf)
    audio.pause()
    try {
      source?.disconnect()
      analyser?.disconnect()
    } catch {
      /* ignore */
    }
  }
}
