import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Icon from '../components/Icon'
import { formatDate, formatPrice, formatTime } from '../lib/utils'

const BADGE = {
  UPCOMING: ['Confirmed', 'bg-emerald-50 text-emerald-700'],
  COMPLETED: ['Event started', 'bg-gray-100 text-gray-600'],
  CANCELLED: ['Cancelled', 'bg-red-50 text-red-600'],
}

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'CANCELLED', label: 'Cancelled' },
]

function stateOf(booking, now) {
  if (booking.status === 'CANCELLED') return 'CANCELLED'
  return new Date(booking.event.date).getTime() > now ? 'UPCOMING' : 'COMPLETED'
}

export default function MyBookings() {
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('ALL')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    api('/api/bookings/me')
      .then((bookings) => {
        if (!cancelled) setData({ bookings, now: Date.now() })
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
    return () => { cancelled = true }
  }, [reloadKey])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const cancel = async (booking) => {
    if (!window.confirm(`Cancel your booking for ${booking.event.name}?`)) return
    setBusyId(booking.id)
    setError('')
    try {
      await api(`/api/bookings/${booking.id}/cancel`, { method: 'POST' })
      setToast(`Booking #${booking.id} cancelled. ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} returned.`)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (!data && !error) return <p className="text-gray-500">Loading bookings...</p>

  const { bookings = [], now = 0 } = data ?? {}
  const visible = bookings.filter((b) => tab === 'ALL' || stateOf(b, now) === tab)

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 top-20 z-50 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500">View your tickets and cancel before the event starts.</p>
        </div>
        <div className="flex gap-1 rounded-xl border border-gray-200 bg-white p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                tab === t.key ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:text-emerald-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-gray-500">
            {bookings.length === 0 ? "You haven't booked anything yet." : 'No bookings in this view.'}
          </p>
          {bookings.length === 0 && (
            <Link to="/events" className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700">
              Browse events
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-4">
          {visible.map((b) => {
            const state = stateOf(b, now)
            const [label, badge] = BADGE[state]
            return (
              <li key={b.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${badge}`}>{label}</span>
                  <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-600">
                    {b.event.category}
                  </span>
                  <span className="ml-auto text-xs text-gray-400">Booking #{b.id}</span>
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{b.event.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                      <Icon name="pin" className="h-4 w-4" />
                      {b.event.venue}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                      <Icon name="calendar" className="h-4 w-4" />
                      {formatDate(b.event.date)} · {formatTime(b.event.date)}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-2xl font-semibold text-gray-900">{formatPrice(b.totalPrice)}</p>
                    <p className="text-sm text-gray-500">
                      {b.tickets} ticket{b.tickets > 1 ? 's' : ''} × {formatPrice(b.totalPrice / b.tickets)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">
                    Booked on {formatDate(b.createdAt)} · {formatTime(b.createdAt)}
                  </p>
                  {state === 'UPCOMING' && (
                    <button
                      onClick={() => cancel(b)}
                      disabled={busyId === b.id}
                      className="rounded-lg border border-red-200 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {busyId === b.id ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}