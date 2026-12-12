export const EMPTY_FILTERS = {
  name: '', venue: '', category: '', minPrice: '', maxPrice: '', from: '', to: '',
}

// Turns the filter form into the query string the search endpoint expects.
export function buildQuery(f) {
  const p = new URLSearchParams()
  for (const key of ['name', 'venue', 'category', 'minPrice', 'maxPrice']) {
    const value = String(f[key] ?? '').trim()
    if (value) p.set(key, value)
  }
  if (f.from) p.set('from', new Date(`${f.from}T00:00:00`).toISOString())
  if (f.to) p.set('to', new Date(`${f.to}T23:59:59.999`).toISOString())
  const qs = p.toString()
  return qs ? `?${qs}` : ''
}

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
})
const timeFmt = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric', minute: '2-digit', hour12: true,
})
const priceFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
})

export const formatDate = (d) => dateFmt.format(new Date(d))
export const formatTime = (d) => timeFmt.format(new Date(d)).toUpperCase()
export const formatPrice = (n) => priceFmt.format(n)

export function eventStatus(event) {
  if (new Date(event.date).getTime() <= Date.now()) return 'STARTED'
  if (event.seatsAvailable <= 0) return 'SOLD_OUT'
  return 'OPEN'
}

export function startsIn(date, now) {
  const ms = new Date(date).getTime() - now
  const hours = Math.round(ms / 3600000)
  if (hours < 1) return 'starting soon'
  if (hours < 24) return `in ${hours} hour${hours === 1 ? '' : 's'}`
  const days = Math.round(ms / 86400000)
  return days === 1 ? 'tomorrow' : `in ${days} days`
}