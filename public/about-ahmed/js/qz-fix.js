/* إصلاحات خفيفة لصفحة «عن أحمد»: سنين عربية، وصور حقيقية على الكروت. */
;(function () {
  var DIGITS = { 0: '٠', 1: '١', 2: '٢', 3: '٣', 4: '٤', 5: '٥', 6: '٦', 7: '٧', 8: '٨', 9: '٩' }

  var PHOTOS = [
    [/غرفة المونتاج|مكتب المونتاج/, '/fractal/optimized/08.webp'],
    [/أمام الكاميرا|بورتريه الاستوديو|أحمد قاسم — قاسمز|أحمد قاسم$/, '/about-ahmed/images/ahmed-profile-right.webp'],
    [/خلف الكواليس|خلف العدسة|من كواليس/, '/about-ahmed/images/ahmed-profile-left.webp'],
    [/معرض الحكايات|حكاية مدينة|الكلاسيكي/, '/fractal/optimized/15.webp'],
    [/أون إير|بكرة/, '/images/ed/shots/desk.jpg'],
    [/قاسم الافتراضي/, '/fractal/optimized/51.webp'],
    [/الزجاج السائل|الهوية البصرية/, '/fractal/optimized/70.webp'],
    [/قاع الأفكار|المسودات/, '/images/ed/shots/ideas.jpg'],
    [/الوصول|Arrival/, '/images/ed/shots/verdict.jpg'],
    [/كثيب|Dune/, '/fractal/optimized/01.webp'],
    [/أوبنهايمر/, '/fractal/optimized/02.webp'],
    [/الانفصال|Severance/, '/images/ed/shots/series.jpg'],
    [/ساموراي/, '/fractal/optimized/09.webp'],
    [/تشريح سقوط/, '/fractal/optimized/86.webp'],
    [/معمار الصمت/, '/fractal/optimized/78.webp'],
    [/اللقطة الطويلة|كيف نحكي/, '/fractal/optimized/71.webp'],
    [/الجريدة المصوّرة|بداية القناة|منصة قاسمز|عالم قاسمز|مساحة للصورة/, '/fractal/optimized/99.webp'],
    [/تفاصيل الإنتاج/, '/fractal/optimized/48.webp'],
    [/الفِردِكت/, '/images/ed/shots/verdict.jpg'],
  ]

  var FALLBACKS = [
    '/fractal/optimized/01.webp',
    '/fractal/optimized/02.webp',
    '/fractal/optimized/08.webp',
    '/fractal/optimized/09.webp',
    '/fractal/optimized/15.webp',
    '/fractal/optimized/48.webp',
    '/fractal/optimized/51.webp',
    '/fractal/optimized/58.webp',
    '/fractal/optimized/70.webp',
    '/fractal/optimized/71.webp',
    '/fractal/optimized/78.webp',
    '/fractal/optimized/86.webp',
    '/fractal/optimized/99.webp',
    '/fractal/optimized/106.webp',
    '/fractal/optimized/107.webp',
  ]

  function toArabicDigits(value) {
    return String(value).replace(/\d/g, function (d) {
      return DIGITS[d] || d
    })
  }

  function paintYears(root) {
    var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT)
    var node
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !/20\d{2}/.test(node.nodeValue)) continue
      if (node.parentElement && node.parentElement.closest('script, style')) continue
      node.nodeValue = toArabicDigits(node.nodeValue)
    }
  }

  function photoFor(label) {
    for (var i = 0; i < PHOTOS.length; i++) {
      if (PHOTOS[i][0].test(label)) return PHOTOS[i][1]
    }
    var hash = 0
    for (var j = 0; j < label.length; j++) hash = (hash + label.charCodeAt(j) * (j + 1)) % FALLBACKS.length
    return FALLBACKS[hash]
  }

  function fillCards() {
    document.querySelectorAll('.qz-icon-card').forEach(function (card) {
      if (card.classList.contains('has-photo')) return
      var label = card.getAttribute('aria-label') || ''
      var img = document.createElement('img')
      img.className = 'qz-card-photo'
      img.src = photoFor(label)
      img.alt = ''
      img.loading = 'lazy'
      img.decoding = 'async'
      card.appendChild(img)
      card.classList.add('has-photo')
    })
  }

  function boot() {
    document.documentElement.lang = 'ar'
    paintYears(document.body)
    fillCards()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
  window.addEventListener('load', function () {
    paintYears(document.body)
    fillCards()
  })
})()
