# Polish v1 - Plan & Progress

## Goals
- Clean dead/experimental code
- Improve animation performance (especially on mobile)
- Better organization
- Image optimization
- Bug fixes

## Progress

### 1. Animation Performance ✅
- Updated `src/components/motion/Motion.jsx`:
  - Reduced blur intensity (4px / 3px instead of 8px / 6px)
  - Slightly faster timings
  - Same visual feel + reduced-motion support

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` are experimental (Liquid Glass UI lab + nav mode).
- Not linked in navigation or sitemap.
- Recommendation: keep for development, or move to a separate branch if not needed in production.

### 3. Organization 📝
- Two parallel systems exist:
  - `src/ed/` (EffectDraft) used for main routes (Home, Videos, Stories, Articles, OnAir, Books)
  - Regular pages in `src/pages/`
- Large Liquid Glass component library in `src/components/liquid-glass/` (copied, not modified).
- Recommendation: gradually consolidate if the Ed system is the preferred direction.

### 4. Image Optimization 📝
Recommendations for `public/` assets:
- Convert large PNGs / textures to WebP or AVIF where possible.
- Use responsive images (`srcset`) for hero and gallery images.
- Lazy-load below-the-fold images (already partially done).
- Compress WebGL textures and font files if not already optimized.
- YouTube thumbnails are external (no local optimization needed).

### 5. Bug Fixes
- No obvious TODO/FIXME found in quick scan.
- Error boundary exists in App.jsx.

## Next Steps
- Review large CSS files (`ed-base.css`, `ed-qz.css`) for unused rules.
- Audit public/ images sizes.
- Consider removing or isolating lab routes for production builds.
