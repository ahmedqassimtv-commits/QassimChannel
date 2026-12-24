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
- `src/pages/Videos.jsx`: card blur reduced from 8px → 4px.

**Remaining recommended (when editing those files):**
- `src/components/ai/AiHost.jsx` — blur(8px)/blur(6px)
- `src/pages/Stories.jsx` — blur(6px)
- Smaller components already light.

**Motion Engine Guidelines:**
1. Prefer shared components from `Motion.jsx`.
2. Keep element `filter: blur()` ≤ 6px on mobile.
3. Clear with `transitionEnd: { filter: 'none' }` when possible.
4. Respect `prefers-reduced-motion`.

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` experimental, not in main nav.

### 3. Organization 📝
- Dual systems exist (`ed/` + `pages/`).
- Central motion system improved and in use.
- Large CSS files remain.

### 4. Image Optimization 📝
- Audit `public/about-ahmed/` assets.
- Prefer WebP/AVIF.
- Lazy-load below-fold images.

### 5. Notes
- No TODO/FIXME found in src.
- All changes on branch `polish-v1`.
- Large file full rewrites limited by tool truncation; targeted safe edits continue.

## Current Status
Core motion performance improved across Motion.jsx, Home, and Videos pages. Continuing with more targeted cleanups and documentation.
