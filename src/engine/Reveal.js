import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ظهور الكروت بقطعة مايلة (لغة اللوجو): الكارت بيتكشف من تحت لفوق بحافة
   مايلة، وبيطلع سنة. كل مجموعة بتظهر ورا بعض (batch + stagger). */
export function revealCuts(root, selector = '[data-reveal]') {
  const els = [...root.querySelectorAll(selector)]
  if (!els.length) return () => {}
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {}
  gsap.set(els, { clipPath: 'polygon(0% 100%, 100% 88%, 100% 100%, 0% 100%)', y: 40 })
  const triggers = ScrollTrigger.batch(els, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        y: 0,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.09,
        clearProps: 'clipPath,transform',
      }),
  })
  return () => {
    triggers.forEach((t) => t.kill())
    gsap.set(els, { clearProps: 'clipPath,transform' })
  }
}
