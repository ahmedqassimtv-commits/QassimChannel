import { useSyncExternalStore } from 'react'

/* وضع التجربة للنافبار السائل: محفوظ في الجلسة (sessionStorage) */
const KEY = 'qz-lab-nav'
const listeners = new Set()

function read() {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setLabNav(on) {
  try {
    if (on) sessionStorage.setItem(KEY, '1')
    else sessionStorage.removeItem(KEY)
  } catch {
    /* وضع التصفح الخاص */
  }
  listeners.forEach((l) => l())
}

export function useLabNav() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
    () => false,
  )
}
