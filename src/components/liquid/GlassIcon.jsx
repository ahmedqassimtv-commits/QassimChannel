/* ══ أيقونات النافبار: أيقونة تطبيق زجاجية لامعة ═══════════════════════════
   بلاطة بزوايا ناعمة بتدرّج أزرق غامق، لمعة ناعمة فوق، نور أزرق فاتح خفيف
   من تحت، وحافة بيضا رفيعة. الرسمة جوه بتدرّج أبيض لأزرق ثلجي، وتحتها ظل
   أزرق غامق نص بكسل عشان تبان بارزة.
   التدرّجات معرّفة مرة واحدة (GlassIconDefs في LiquidGlassFilters)، وكلها
   userSpaceOnUse على شبكة 24، فأي أيقونة بتستخدمها.
   الحركة (qz-nicon data-motion) بتشتغل على الرسمة بس (.qz-gi-glyph)،
   والبلاطة ثابتة. */

export function GlassIcon({ icon: Icon, className = '' }) {
  return (
    <svg className={`qz-gi ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect className="qz-gi-tile" x="1" y="1" width="22" height="22" rx="7" fill="url(#qz-gi-tile)" />
      <rect x="1" y="1" width="22" height="22" rx="7" fill="url(#qz-gi-glow)" />
      <path d="M1 8a7 7 0 0 1 7-7h8a7 7 0 0 1 7 7v1.2c-3 1.6-7 2.3-11 2.3S4 10.8 1 9.2z" fill="url(#qz-gi-sheen)" />
      <rect x="1.3" y="1.3" width="21.4" height="21.4" rx="6.7" fill="none" stroke="url(#qz-gi-rim)" strokeWidth="0.6" />
      <g className="qz-gi-glyph">
        <Icon x="5.6" y="6.1" width="12.8" height="12.8" color="#061433" strokeWidth={2.3} opacity={0.45} absoluteStrokeWidth={false} />
        <Icon x="5.6" y="5.6" width="12.8" height="12.8" color="url(#qz-gi-glyph)" strokeWidth={2.3} absoluteStrokeWidth={false} />
      </g>
    </svg>
  )
}

/* التدرّجات المشتركة (بتترسم مرة واحدة جوه <defs> عامة) */
export function GlassIconDefs() {
  return (
    <>
      <linearGradient id="qz-gi-tile" gradientUnits="userSpaceOnUse" x1="3" y1="1" x2="21" y2="23">
        <stop offset="0" stopColor="#4f86ea" />
        <stop offset="0.45" stopColor="#1f4aa3" />
        <stop offset="1" stopColor="#0a1a45" />
      </linearGradient>
      <radialGradient id="qz-gi-glow" gradientUnits="userSpaceOnUse" cx="12" cy="24" r="12">
        <stop offset="0" stopColor="#8fd0ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#8fd0ff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="qz-gi-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="11.5">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="qz-gi-rim" gradientUnits="userSpaceOnUse" x1="4" y1="1" x2="20" y2="23">
        <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.12" />
        <stop offset="1" stopColor="#bfe3ff" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="qz-gi-glyph" gradientUnits="userSpaceOnUse" x1="4" y1="2" x2="20" y2="22">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#b8deff" />
      </linearGradient>
    </>
  )
}
