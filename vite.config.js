import { fileURLToPath } from 'node:url'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* ══ خريطة الموقع لجوجل (sitemap.xml) ══════════════════════════════════
   بتتولّد مع كل build من الصفحات الثابتة + كل مقال منشور (مش مسودة) في
   src/content/articles، فأي مقال جديد من لوحة الكتابة بيدخل الخريطة لوحده. */
const SITE_URL = 'https://qassimz.com'
const STATIC_PAGES = [
  '/',
  '/videos',
  '/videos/shorts',
  '/verdict/movies',
  '/verdict/series',
  '/stories',
  '/articles',
  '/ideas',
  '/masaha/on-air',
  '/masaha/books',
  '/masaha/ahmed',
]

function sitemapPlugin() {
  return {
    name: 'qz-sitemap',
    apply: 'build',
    generateBundle() {
      const dir = fileURLToPath(new URL('./src/content/articles', import.meta.url))
      const articles = readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => {
          const raw = readFileSync(`${dir}/${f}`, 'utf8')
          const front = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
          const draft = /^draft:\s*['"]?true/m.test(front)
          const date = front.match(/^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m)?.[1]
          return { slug: f.replace(/\.md$/, ''), draft, date }
        })
        .filter((a) => !a.draft)
      const url = (loc, lastmod) =>
        `  <url><loc>${SITE_URL}${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...STATIC_PAGES.map((p) => url(p)),
        ...articles.map((a) => url(`/articles/${encodeURIComponent(a.slug)}`, a.date)),
        '</urlset>',
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sitemapPlugin()],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    // Vite 8 uses OXC/Rolldown — minify default is 'oxc'
    sourcemap: false,
    cssCodeSplit: true,
    rolldownOptions: {
      output: {
        // حذف console.* و debugger من كود الإنتاج — عبر خيار المصغّر الموثّق
        // في Rolldown (output.minify.compress بصيغة camelCase).
        // ملاحظة: build.oxcOptions ليس خياراً موثقاً في Vite 8 وكان يُتجاهل بصمت.
        minify: {
          compress: {
            dropConsole: true,
            dropDebugger: true,
          },
        },
        // تقسيم واضح للحزم لتسريع تحميل الصفحة
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react'
          }
          if (
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-router/')
          ) {
            return 'router'
          }
          if (id.includes('node_modules/framer-motion/')) {
            return 'framer-motion'
          }
        },
      },
    },
  },
})
