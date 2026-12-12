import { useEffect, useState } from 'react'
import { api } from '../api'
import EventForm from '../components/EventForm'
import { formatDate, formatPrice, formatTime } from '../lib/utils'

const button = 'rounded-lg border px-3 py-1.5 text-sm font-medium'

function AddSeats({ onAdd }) {
  const [seats, setSeats] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (await onAdd(Number(seats))) setSeats('')
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        type="number" min="1" step="1" required placeholder="Seats"
        aria-label="Seats to add" value={seats} onChange={(e) => setSeats(e.target.value)}
        className="w-24 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-emerald-500"
      />
      <button className={`${button} border-emerald-200 text-emerald-700 hover:bg-emerald-50`}>Add seats</button>
    </form>
  )
}

export default function AdminPanel() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, 'new', or an event
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    api('/api/events')
      .then((data) => { if (!cancelled) setEvents(data) })
      .catch((err) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [reloadKey])

  const done = (text) => {
    setMessage(text)
    setError('')
    setEditing(null)
    setReloadKey((k) => k + 1)
  }

  // Runs an API action and reports the result. Returns true on success.
  const run = async (action, successText) => {
    setMessage('')
    setError('')
    try {
      await action()
      done(successText)
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  const remove = (event) => {
    if (!window.confirm(`Delete ${event.name}? This cannot be undone.`)) return
    run(() => api(`/api/events/${event.id}`, { method: 'DELETE' }), `${event.name} deleted`)
  }

  const addSeats = (event, seats) =>
    run(
      () => api(`/api/events/${event.id}/add-seats`, { method: 'POST', body: { seats } }),
      `${seats} seats added to ${event.name}`,
    )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Manage events</h1>
          <p className="text-sm text-gray-500">Add, edit and delete upcoming events.</p>
        </div>
        <button onClick={() => setEditing('new')} className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          Add event
        </button>
      </div>

      {message && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
      {!events && !error && <p className="text-gray-500">Loading events...</p>}
      {events?.length === 0 && <p className="text-gray-500">No upcoming events. Add the first one.</p>}

      <ul className="space-y-4">
        {events?.map((e) => (
          <li key={e.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h2 className="font-semibold text-gray-900">{e.name}</h2>
                <p className="text-sm text-gray-500">{e.code}, {e.venue}</p>
                <p className="text-sm text-gray-500">{formatDate(e.date)}, {formatTime(e.date)}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-semibold text-emerald-600">{formatPrice(e.price)}</p>
                <p className="text-sm text-gray-500">{e.seatsAvailable} seats left</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-gray-100 pt-4">
              <AddSeats onAdd={(seats) => addSeats(e, seats)} />
              <div className="flex gap-2">
                <button onClick={() => setEditing(e)} className={`${button} border-gray-200 text-gray-700 hover:bg-gray-50`}>Edit</button>
                <button onClick={() => remove(e)} className={`${button} border-red-200 text-red-600 hover:bg-red-50`}>Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <EventForm event={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={done} />
      )}
    </div>
  )
}