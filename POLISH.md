# Polish v1 - Plan & Progress

## Goals
- Clean dead/experimental code
- Improve animation performance (especially on mobile)
- Better organization
- Image optimization
- Bug fixes

## Progress

### 1. Animation Performance ✅ (partial)
- Updated `src/components/motion/Motion.jsx` (lighter blur + better timings).
- Remaining heavy `filter: blur()` usages found in:
  - `src/pages/Home.jsx` (blur(14px) on hero, blur(8px) on cards)
  - `src/ed/ed-qz.css` uses `backdrop-filter: blur(...)` (different, less expensive than element filter blur in many cases).

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` are experimental.
- Not in main navigation or sitemap.
- Safe to keep or isolate.

### 3. Organization 📝
- Dual systems: `src/ed/` (active for main routes) + `src/pages/`.
- Large CSS files: `ed-base.css` (~58KB), `ed-qz.css` (~67KB).
- Liquid Glass library is copied and not meant to be modified.

### 4. Image Optimization 📝
Recommendations:
- Audit large assets in `public/about-ahmed/` (WebGL textures, fonts, basis transcoder).
- Prefer WebP/AVIF for photographic images.
- Ensure `loading="lazy"` on below-fold images (partially present).
- External YouTube thumbs don't need local optimization.

### 5. Bug Fixes
- No critical issues found in scan.

## Next Safe Steps
- Optionally lighten remaining filter blur in Home.jsx (requires careful full-file edit).
- Review CSS for unused rules if desired.
- Image audit of public/ folder sizes.
