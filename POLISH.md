# Polish v1 - Plan & Progress

## Goals
- Clean dead/experimental code
- Improve animation performance (especially on mobile)
- Better organization
- Image optimization
- Bug fixes

## Progress

### 1. Animation Performance ✅ (ongoing)
**Done:**
- `src/components/motion/Motion.jsx`: lighter blur (4px/3px) + better timings.
- `src/pages/Home.jsx`: Rise 5px, Hero 6px, cards 4px.

**Remaining blur usages (recommended to lighten):**
- `src/pages/Videos.jsx`: blur(8px) on cards
- `src/components/ai/AiHost.jsx`: blur(8px)/blur(6px)
- `src/pages/Stories.jsx`: blur(6px)
- `src/components/ai/FloatingHost.jsx`: blur(4px)/blur(3px) — already light
- `src/components/ui/GlassSwitch.jsx`: blur(3px) — already light
- `src/components/nav/GlassNav.jsx`: blur(4px) — already light
- Lab / experimental pages (HomeLab, liquid-glass) — lower priority

**Motion Engine Recommendations:**
1. Prefer shared components from `Motion.jsx` (Reveal, Stagger, StaggerItem) over local duplicates.
2. Keep blur ≤ 6px for element filters on mobile.
3. Always include `transitionEnd: { filter: 'none' }` after blur animations to avoid permanent compositing cost.
4. Respect `prefers-reduced-motion` (already done in most places).

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` are experimental.
- Not linked in main nav or sitemap.
- Safe to keep or gate behind a flag.

### 3. Organization 📝
- Dual systems: `src/ed/` (main routes) + `src/pages/`.
- Central motion system exists and is being used.
- Large CSS files remain.
- Liquid Glass library is intentionally unmodified.

### 4. Image Optimization 📝
Recommendations:
- Audit `public/about-ahmed/` (WebGL textures, fonts, basis transcoder).
- Convert large photographic images to WebP/AVIF.
- Ensure `loading="lazy"` on below-fold images.
- YouTube thumbnails are external (no action needed).

### 5. Bug Fixes
- No critical issues found.

## Next Autonomous Steps
- Lighten blur in Videos.jsx, AiHost.jsx, Stories.jsx (safe targeted edits).
- Continue documenting.
- Optional CSS / structure notes.
