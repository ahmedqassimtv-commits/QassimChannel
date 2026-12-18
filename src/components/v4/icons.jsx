/* أيقونات قاسمز — ستايل حديث (روح SF Symbols): خط 1.7 مدوّر، وطبقة تعبئة
   خفيفة بتظهر في الحالة النشطة. كل أيقونة متقسمة لأجزاء (i-*) عشان كل واحدة
   تعمل حركتها الخاصة لما الماوس يعدّي أو تتداس (الحركات في v4.css). */
const Svg = ({ children, name }) => (
  <svg className={`qi qi-${name}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const Icon = {
  // بيت: السقف بينطّ والباب بيتفتح
  home: (
    <Svg name="home">
      <path className="i-fill" d="M5.6 10.6v8.1c0 .9.7 1.6 1.6 1.6h9.6c.9 0 1.6-.7 1.6-1.6v-8.1L12 5.7z" />
      <path className="i-roof" d="M3.6 11.4 11 5.2a1.6 1.6 0 0 1 2 0l7.4 6.2" />
      <path d="M5.6 10.2v8.5c0 .9.7 1.6 1.6 1.6h9.6c.9 0 1.6-.7 1.6-1.6v-8.5" />
      <path className="i-door" d="M10 20.3v-4.1a2 2 0 0 1 4 0v4.1" />
    </Svg>
  ),
  // شاشة: زرار التشغيل بيزق لقدّام
  videos: (
    <Svg name="videos">
      <rect className="i-fill" x="3.2" y="5.2" width="17.6" height="13.6" rx="4" />
      <rect x="3.2" y="5.2" width="17.6" height="13.6" rx="4" />
      <path className="i-play" d="M10.4 9.7v4.6c0 .55.6.9 1.05.6l3.5-2.3a.7.7 0 0 0 0-1.2l-3.5-2.3c-.45-.3-1.05.05-1.05.6z" fill="currentColor" stroke="none" />
    </Svg>
  ),
  // نجمة الحكم: بتلف وتلمع
  verdict: (
    <Svg name="verdict">
      <g className="i-star">
        <path className="i-fill" d="M11.2 4.1a.9.9 0 0 1 1.6 0l2.05 4.15 4.55.66a.9.9 0 0 1 .5 1.53l-3.3 3.2.78 4.53a.9.9 0 0 1-1.3.95L12 16.98l-4.08 2.14a.9.9 0 0 1-1.3-.95l.78-4.53-3.3-3.2a.9.9 0 0 1 .5-1.53l4.55-.66z" />
        <path d="M11.2 4.1a.9.9 0 0 1 1.6 0l2.05 4.15 4.55.66a.9.9 0 0 1 .5 1.53l-3.3 3.2.78 4.53a.9.9 0 0 1-1.3.95L12 16.98l-4.08 2.14a.9.9 0 0 1-1.3-.95l.78-4.53-3.3-3.2a.9.9 0 0 1 .5-1.53l4.55-.66z" />
      </g>
      <path className="i-spark" d="M20 2.6v2.6M18.7 3.9h2.6" />
    </Svg>
  ),
  // صورة: الشمس بتطلع ورا الجبل
  stories: (
    <Svg name="stories">
      <rect className="i-fill" x="3.2" y="4.4" width="17.6" height="15.2" rx="4" />
      <rect x="3.2" y="4.4" width="17.6" height="15.2" rx="4" />
      <circle className="i-sun" cx="15.4" cy="9.4" r="1.55" />
      <path className="i-hill" d="m3.6 16.6 4.1-3.9a1.4 1.4 0 0 1 1.9 0l4.3 4.1m-1.6-1.6 1.5-1.4a1.4 1.4 0 0 1 1.9 0l3.6 3.4" />
    </Svg>
  ),
  // ورقة: السطور بتتكتب
  articles: (
    <Svg name="articles">
      <path className="i-fill" d="M7.3 3.6h6.1l4.9 4.9v10.2c0 .9-.7 1.7-1.7 1.7H7.3c-.9 0-1.7-.8-1.7-1.7V5.3c0-.9.8-1.7 1.7-1.7z" />
      <path d="M7.3 3.6h6.1l4.9 4.9v10.2c0 .9-.7 1.7-1.7 1.7H7.3c-.9 0-1.7-.8-1.7-1.7V5.3c0-.9.8-1.7 1.7-1.7z" />
      <path d="M13.3 3.8v3.3c0 .8.6 1.4 1.4 1.4h3.4" />
      <path className="i-line i-line1" pathLength="1" d="M9 12.4h6" />
      <path className="i-line i-line2" pathLength="1" d="M9 15.8h4" />
    </Svg>
  ),
  // لمبة: بتنوّر وتطلع شعاع
  ideas: (
    <Svg name="ideas">
      <path className="i-fill" d="M12 3.6a6 6 0 0 0-3.6 10.8c.55.45.85 1.05.85 1.75v.75h5.5v-.75c0-.7.3-1.3.85-1.75A6 6 0 0 0 12 3.6z" />
      <path className="i-bulb" d="M12 3.6a6 6 0 0 0-3.6 10.8c.55.45.85 1.05.85 1.75v.75h5.5v-.75c0-.7.3-1.3.85-1.75A6 6 0 0 0 12 3.6z" />
      <path d="M9.6 19.4h4.8" />
      <path className="i-ray" pathLength="1" d="M12 1v.6M19.8 4.2l-.5.5M4.2 4.2l.5.5M22 10.8h-.7M2.7 10.8H2" />
    </Svg>
  ),
  // المزيد: المربعات بتتفرّد
  more: (
    <Svg name="more">
      <rect className="i-sq i-sq1" x="4.2" y="4.2" width="6.4" height="6.4" rx="2" />
      <rect className="i-sq i-sq2" x="13.4" y="4.2" width="6.4" height="6.4" rx="2" />
      <rect className="i-sq i-sq3" x="4.2" y="13.4" width="6.4" height="6.4" rx="2" />
      <circle className="i-sq i-sq4" cx="16.6" cy="16.6" r="3.3" />
    </Svg>
  ),
  // بحث: العدسة بتميل وتكبّر
  search: (
    <Svg name="search">
      <g className="i-lens">
        <circle className="i-fill" cx="10.6" cy="10.6" r="6.1" />
        <circle cx="10.6" cy="10.6" r="6.1" />
        <path d="m15.2 15.2 4.6 4.6" />
        <path className="i-glint" d="M8 8.6a3.2 3.2 0 0 1 2.4-1.7" />
      </g>
    </Svg>
  ),
  close: (
    <Svg name="close">
      <path d="m6.5 6.5 11 11m0-11-11 11" />
    </Svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l9.8-6.4a1 1 0 0 0 0-1.8L9.6 4.7c-.7-.4-1.6.1-1.6.9z" />
    </svg>
  ),
  arrowNext: (
    <Svg name="next">
      <path d="m14.5 6-6 6 6 6" />
    </Svg>
  ),
  arrowPrev: (
    <Svg name="prev">
      <path d="m9.5 6 6 6-6 6" />
    </Svg>
  ),
}
