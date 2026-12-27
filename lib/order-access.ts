const KEY = 'nabs_ng:v1:my_orders'

/**
 * Demo-mode order access list. A code lands here after a successful lookup,
 * a new checkout, or a matching signed-in customer session. In production this
 * gate is replaced by Supabase RLS on the orders table.
 */
export function getAccessibleCodes(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

export function hasOrderAccess(code: string) {
  const wanted = code.trim().toUpperCase()
  return getAccessibleCodes().includes(wanted)
}

export function grantOrderAccess(code: string) {
  if (typeof window === 'undefined') return
  const wanted = code.trim().toUpperCase()
  const codes = getAccessibleCodes()
  if (codes.includes(wanted)) return
  try {
    window.localStorage.setItem(KEY, JSON.stringify([wanted, ...codes].slice(0, 40)))
  } catch {
    // Access simply lasts for this page view when storage is unavailable.
  }
}
