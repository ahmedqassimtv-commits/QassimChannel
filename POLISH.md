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

**Blur audit (remaining, recommended to lighten when editing):**
- `src/pages/Videos.jsx` — blur(8px) on cards
- `src/components/ai/AiHost.jsx` — blur(8px)/blur(6px)
- `src/pages/Stories.jsx` — blur(6px)
- Smaller components (FloatingHost, GlassSwitch, GlassNav) already use light blur (≤4px).

**Motion Engine Guidelines (for future edits):**
1. Prefer shared components from `Motion.jsx`.
2. Keep element `filter: blur()` ≤ 6px on mobile.
3. Always clear with `transitionEnd: { filter: 'none' }`.
4. Respect `prefers-reduced-motion`.

### 2. Experimental / Lab Pages 📝
- `/lab` and `/lab/nav` experimental, not in main nav.

### 3. Organization 📝
- Dual systems exist (`ed/` + `pages/`).
- Central motion system is in place and improved.
- Large CSS files remain.

### 4. Image Optimization 📝
- Audit `public/about-ahmed/` assets.
- Prefer WebP/AVIF.
- Lazy-load below-fold images.

### 5. Notes
- Large file full replacements are limited by tool truncation (~20KB).
- Safe incremental improvements and documentation continue.
- All changes are on branch `polish-v1`.

## Current Status
Performance wins applied to core motion system and Home page. Further large-file cleanups can be done in smaller targeted commits when full content is available.
