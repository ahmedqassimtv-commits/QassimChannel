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
