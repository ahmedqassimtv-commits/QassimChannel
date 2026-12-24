# Polish v1 - Plan & Progress

## Goals
- Clean dead/experimental code
- Improve animation performance (especially on mobile)
- Better organization
- Image optimization
- Bug fixes

## Progress

### 1. Animation Performance ✅
- `src/components/motion/Motion.jsx`: lighter blur + better timings.
- `src/pages/Home.jsx`: 
  - Rise: blur 10px → 5px
  - Hero: blur 14px → 6px
  - Latest cards: blur 8px → 4px / exit 6px → 3px
- Same visual language + reduced-motion support preserved.

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` are experimental (Liquid Glass UI).
- Not in main navigation or sitemap.
- Recommendation: keep for design exploration or isolate from production builds.

### 3. Organization & Motion Engine 📝
Current state:
- Dual systems: `src/ed/` (EffectDraft - used for main routes) + regular pages.
- Central motion system in `Motion.jsx` (Reveal, Stagger, SplitTitle, pageVariants).
- Local motion helpers (e.g. Rise in Home.jsx).
- Large CSS files (`ed-base.css`, `ed-qz.css`).

Recommendations for a cleaner motion engine:
1. Prefer the shared `Motion.jsx` components over local duplicates where possible.
2. Add more spring presets if needed (already has SPRING, SPRING_NAV, SPRING_SOFT).
3. Consider extracting common layout patterns (section wrappers, heading styles) into reusable components.
4. Gradually reduce reliance on heavy `filter: blur()` in favor of opacity + transform where the feel allows.

### 4. Image Optimization 📝
- Audit large assets in `public/about-ahmed/` (textures, fonts, WebGL files).
- Prefer WebP/AVIF for photos.
- Ensure lazy loading on below-fold images.
- External YouTube thumbnails are fine.

### 5. Bug Fixes
- No critical issues found in scans.

## Next Steps
- Optional: further unify motion helpers.
- Image size audit.
- CSS cleanup if desired.
- Consider consolidating the dual page systems long-term.
