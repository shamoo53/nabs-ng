const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

export function formatNaira(amount: number) {
  return naira.format(amount)
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.max(1, Math.round(diff / 60000))
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} hr${hours > 1 ? 's' : ''} ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return formatDay(iso)
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

/** Compare Nigerian numbers written as 0803..., +234803..., 234803... */
export function phonesMatch(a: string, b: string) {
  const da = digitsOnly(a)
  const db = digitsOnly(b)
  if (da.length < 10 || db.length < 10) return da === db && da.length > 0
  return da.slice(-10) === db.slice(-10)
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function whatsappLink(number: string, message: string) {
  const digits = digitsOnly(number).replace(/^0/, '234')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
