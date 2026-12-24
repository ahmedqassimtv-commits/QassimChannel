# Polish v1 - Plan & Progress

## Goals
- Clean dead/experimental code
- Improve animation performance (especially on mobile)
- Better organization
- Image optimization
- Bug fixes

## Progress

### 1. Animation Performance ✅
**Completed:**
- `src/components/motion/Motion.jsx`: lighter blur + better timings.
- `src/pages/Home.jsx`: all local blur effects reduced.
- `src/pages/Videos.jsx`: card blur 8px → 4px.
- `src/components/ai/AiHost.jsx`: panel blur 8px/6px → 4px/3px.

**Remaining (lower priority or already light):**
- `src/pages/Stories.jsx` — blur(6px) on card transitions.
- Smaller components (FloatingHost, GlassSwitch, GlassNav) already ≤4px.

**Motion Engine Guidelines:**
1. Prefer shared components from `Motion.jsx`.
2. Keep element `filter: blur()` ≤ 6px on mobile.
3. Clear with `transitionEnd: { filter: 'none' }` when possible.
4. Respect `prefers-reduced-motion`.

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` experimental, not in main nav.

### 3. Organization 📝
- Dual systems exist (`ed/` + `pages/`).
- Central motion system improved and actively used.
- Large CSS files remain.

### 4. Image Optimization 📝
- Audit `public/about-ahmed/` assets (textures, fonts, WebGL).
- Prefer WebP/AVIF for photos.
- Ensure lazy loading on below-fold images.

### 5. Notes
- No TODO/FIXME found in src.
- All changes on branch `polish-v1`.
- Large file full rewrites limited by tool truncation; targeted safe edits continue.

## Current Status
Core animation performance improved across the main motion system, Home, Videos, and AiHost. Continuing targeted cleanups.

---

# Polish v2 — فحص كامل وإصلاحات

الفرع `polish-v1` كان لسه مش مدموج في `main` وقت بدء الشغل. `polish-v2` مبني فوق كل commits بتاعة `polish-v1`، وبعدين الفحص الكامل للموقع.

## اللي اتفحص
- هيكل المشروع، `package.json`، إعدادات Vite وCloudflare (`vite.config.js`، `wrangler.jsonc`، `worker/index.js`).
- الصفحات الحيّة في `src/ed/` والمسارات `/` `/videos` `/stories` `/articles` `/verdict/*` `/ideas` `/masaha/*` وكمان `/lab` و`/lab/nav`.
- المكوّنات، ملفات CSS، ومسارات الصور في `public/`.
- البناء الإنتاجي: `npm run build`.
- `npm run lint` موجود وبيطبع إن مفيش linter متظبط.
- `npm run format:check` بيفشل لأن حزمة `prettier` مش متثبتة في المشروع.

## الإصلاحات

### أخطاء وتنظيف مسارات حيّة
- `src/ed/EdHome.jsx`: `FluidShot` كان بيشغّل WebGL من غير ما يرجّع دالة التنظيف. دلوقتي الـ effect بيرجّع `mountFluid(...)` عشان السياق والمستمعين يتقفلوا عند مغادرة الصفحة.
- `src/ed/SiteField.jsx`: نفس المشكلة مع `mountLines` على خلفية الخطوط الذهبية.
- `src/ed/EdNav.jsx`: قفل تمرير قايمة الموبايل بقى عبر `lockScroll` / `unlockScroll` بدل الكتابة المباشرة على `overflow`. كده قفل صفحة «عن أحمد» أو مشغّل السينما مش بيتفك بالغلط لما القايمة تتقفل أو يحصل تنقّل.
- `src/components/ai/QzAssistant.jsx`: مؤقتات الإغلاق التلقائي بقت بتتنضّف عند unmount.
- `src/components/verdict/CinemaReel.jsx`: حماية لو مصفوفة المراجعات فاضية (الحلقة `while` كانت ممكن متخلصش)، ودعم `prefers-reduced-motion` لدخول البكرة والضبابية والمؤشر المخفي.
- `src/ed/EdHome.jsx` و`src/ed/EdNav.jsx`: حماية من بيانات فاضية (`videos[0]` / `reviews[0]` / `stories[0]`) بدل الانهيار وقت تحميل الوحدة.
- `src/ed/EdPages.jsx`: زر «شغّل آخر حلقة» في أون إير بقى يختار حلقة طويلة زي صفحة الفيديوهات. مكوّن عنوان المقال `ArticleH2` اتنقل برّه الـ render. مفاتيح المعرض بقت من المصدر/التعليق.
- `src/App.jsx`: اتشالت استيرادات صفحات قديمة مش مربوطة بالمسارات الحالية (`Home`، `Videos`، `Stories`، `Articles`، `ArticleView`، `OnAir`، `Books`) و`HomeRoute` غير المستخدم. الملفات نفسها اتسابت في المشروع. مسارات `/lab` زي ما هي.

### أداء وحركة وإتاحة
- `src/pages/Stories.jsx`: ضبابية كارت الحكاية 6px → 4px مع `transitionEnd: { filter: 'none' }`.
- `src/pages/Home.jsx`: الضبابية المتبقية اتخفّفت أو اتقفلت بعد الحركة.
- `src/pages/Videos.jsx`: حركة الكروت بتحترم تقليل الحركة.
- `src/components/ai/AiHost.jsx` و`FloatingHost.jsx`: مسح `filter` بعد الظهور.
- صور الصفحات الحيّة: `alt` أوضح حيث كانت فاضية على صور محتوى، و`loading` / `decoding` حيث كان ناقص.
- `src/pages/ArticleView.jsx`: غلاف المقال بقى `alt={article.title}`.
- `src/pages/Books.jsx`: غلاف الكتاب بقى `alt={book.title}`.

### مسارات الأصول
- `src/ed/sections.js`: `shot()` بقى يعدّي على `assetUrl()`.
- `src/ed/EdHome.jsx` و`src/ed/EdFooter.jsx`: صور أحمد والتوقيع وبكرة أون إير بقت عبر `assetUrl()`.
- `index.html`: أيقونة الموقع بقت `%BASE_URL%favicon.svg`.
- فحص المراجع: مفيش ملف صورة مطلوب ومش موجود في `public/` على المسارات الحيّة.

## صور `public/` الكبيرة (اتوثّقت، ومتضغطتش)
الملفات دي موجودة ومستخدمة أو جزء من srcset، ومفيش ضغط فاقد اتعمل عشان الشكل يفضل مطابق:
- `public/images/stories/structured/nile-painting-v3-3840.webp` ≈ 3.5MB
- `public/images/stories/structured/nile-painting-v3-2400.webp` ≈ 1.9MB
- `public/fractal/optimized/51.webp` ≈ 864KB
- `public/images/onair/cork-front-2048.webp` ≈ 800KB
- `public/images/onair/desk-2560.webp` ≈ 720KB
- صور تيجان الشجر `crown-*-v3-1800.webp` حوالي 0.5MB لكل واحدة
- `public/about-ahmed/` فيه محرك WebGL وخطوط وtextures تقيلة (~8.4MB) ومستخدمة من صفحة «عن أحمد»

اقتراح لاحق: نسخ AVIF اختيارية للّوحات الكبيرة، من غير حذف الأصول الحالية.

## CSS
- ملفات `src/styles/*.css` المستوردة من `index.css` موجودة.
- `src/styles/onair-oryzo.css` و`src/design-systems/**` موجودين على القرص ومش مستوردين. اتسابوا زي ما هم.
- `backdrop-filter` التقيل جزء من شكل الزجاج الحالي، ومتغيّرش عشان التصميم يفضل زي ما هو.
- روابط CSS المطلقة زي `/images/ed/contour.svg` وخطوط `/fonts/...` شغّالة على نشر الجذر `qassimz.com`. لو الموقع اتنشر على مسار فرعي، الروابط دي محتاجة تتظبط مع `BASE_URL`.

## التحقق
- `npm run build` نجح من غير أخطاء استيراد أو أصول ناقصة.
- حجم الحزمة الرئيسية نزل بعد شيل الاستيرادات غير المستخدمة من `App.jsx` (من حوالي 691KB إلى حوالي 512KB قبل الضغط).
- تحذير Vite لحزمة أكبر من 500KB لسه ظاهر، ومش بيمنع البناء.
- المسارات الحيّة رجعت 200 على المعاينة، والصور الأساسية موجودة.

## توصيات متبقية
- إضافة ESLint وPrettier فعليًا للمشروع (`format:check` حاليًا بيفشل لأن الثنائي مش موجود).
- مراجعة الصفحات القديمة غير المربوطة (`Home.jsx`، `Stories.jsx`، …) قبل حذفها.
- تخفيف `blur(10px+)` داخل `CinemaReel` بعد الدخول لو الأداء على الموبايل لسه تقيل، من غير تغيير شكل البكرة.
- توحيد مسارات CSS المطلقة مع `BASE_URL` لو حصل نشر فرعي.
- الإبقاء على `/lab` و`/lab/nav` كصفحات تجربة خارج النافبار.

## الحالة الحالية
`polish-v2` فيه شغل `polish-v1` + الفحص الكامل والإصلاحات الآمنة أعلاه، مع الحفاظ على التصميم والنصوص العربية والمسارات.
