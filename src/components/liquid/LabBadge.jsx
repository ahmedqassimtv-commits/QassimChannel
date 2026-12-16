import { setLabNav } from './labMode.js'

/* شارة صغيرة تحت: انت في وضع التجربة، وزرار خروج */
export default function LabBadge() {
  return (
    <div className="lq-lab-badge" dir="rtl">
      <i aria-hidden="true" />
      وضع التجربة: النافبار الجديد
      <button type="button" onClick={() => setLabNav(false)}>
        خروج
      </button>
    </div>
  )
}
