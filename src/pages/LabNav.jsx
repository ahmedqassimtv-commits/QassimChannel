import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { setLabNav } from '../components/liquid/labMode.js'

/* ══ /lab/nav — بيشغّل «وضع التجربة» للنافبار السائل ══════════════════════
   الزيارة دي بس بتفعّل الوضع للجلسة، وبعدين بترجع للرئيسية: تقدر تتنقل في
   الموقع كله بالنافبار الجديد. زرار «خروج من التجربة» تحت بيرجّع القديم. */
export default function LabNav() {
  useEffect(() => setLabNav(true), [])
  return <Navigate to="/" replace />
}
