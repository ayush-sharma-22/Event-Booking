import { useState } from 'react'
import { api } from '../api'
import Icon from './Icon'
import { formatDate, formatPrice, formatTime } from '../lib/utils'

export default function BookDialog({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const max = event.seatsAvailable

  const confirm = async () => {
    setError('')
    setLoading(true)
    try {
      await api(`/api/events/${event.id}/book`, { method: 'POST', body: { tickets } })
      onBooked(event, tickets)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const stepper =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{event.name}</h2>
            <p className="text-sm text-gray-500">{formatDate(event.date)} · {formatTime(event.date)}</p>
            <p className="text-sm text-gray-500">{event.venue}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">
            <Icon name="x" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Number of tickets</p>
            <p className="text-xs text-gray-500">{max} seats left</p>
          </div>
          <div className="flex items-center gap-3">
            <button className={stepper} disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)} aria-label="Fewer tickets">
              <Icon name="minus" className="h-4 w-4" />
            </button>
            <span className="w-6 text-center text-lg font-semibold tabular-nums">{tickets}</span>
            <button className={stepper} disabled={tickets >= max} onClick={() => setTickets(tickets + 1)} aria-label="More tickets">
              <Icon name="plus" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
          <span className="text-sm text-gray-600">{tickets} × {formatPrice(event.price)}</span>
          <span className="text-lg font-semibold text-emerald-700">{formatPrice(event.price * tickets)}</span>
        </div>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Back
          </button>
          <button
            onClick={confirm}
            disabled={loading}
            className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </div>
    </div>
  )
}