import { forwardRef } from 'react'

/* توقيع «أحمد» — مسارات بتترسم بـ stroke-dashoffset (pathLength=1) */
const PATHS = [
  { d: 'M244 26C241 42 238 58 235 76', w: 5.2 },
  { d: 'M250 10C243 8 236 11 237 16C238 20 246 19 252 18C245 20 237 22 231 23', w: 3.6 },
  {
    d: 'M186 45C195 37 210 38 216 44C220 49 203 59 182 65C172 68 164 68 158 65C150 61 143 66 144 72C145 78 156 79 161 73C164 69 160 63 152 64C140 66 126 70 114 69C107 68 103 60 102 48C105 56 106 66 101 71C95 76 80 76 66 72',
    w: 5,
  },
  { d: 'M246 90C194 83 128 84 56 95', w: 3, o: 0.9 },
  { d: 'M214 97C174 93 124 95 86 102', w: 1.8, o: 0.55 },
]

// نصيب كل مسار من الرسم (بالترتيب: الألف، الهمزة، حمد، الذيل)
export const SIGNATURE_SPANS = [
  [0, 0.12],
  [0.12, 0.22],
  [0.22, 0.78],
  [0.78, 0.94],
  [0.86, 1],
]

const Signature = forwardRef(function Signature({ className = '' }, ref) {
  return (
    <svg ref={ref} viewBox="0 0 300 112" fill="none" className={className} role="img" aria-label="توقيع أحمد">
      {PATHS.map((p, i) => (
        <path
          key={i}
          d={p.d}
          pathLength="1"
          stroke="currentColor"
          strokeWidth={p.w}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={p.o ?? 1}
          style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
        />
      ))}
    </svg>
  )
})

export default Signature
