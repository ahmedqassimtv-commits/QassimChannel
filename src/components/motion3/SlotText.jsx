/* لفّة الحروف للروابط والأزرار (آمنة للعربي): نسختين فوق بعض في نفس
   الخانة؛ مع الهوفر الأولى بتطلع لفوق (-125%) والتانية بتطلع من تحت (125%→0)
   بلون الثيم. الكلمة كلها بتتحرك مع بعض، مفيش تقطيع حروف. */
export default function SlotText({ children, className = '' }) {
  return (
    <span className={`qz-slot ${className}`}>
      <span className="qz-slot-a">{children}</span>
      <span className="qz-slot-b" aria-hidden="true">
        {children}
      </span>
    </span>
  )
}
