import { useState } from 'react'
import { api } from '../api'

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']

// datetime-local inputs need local time as "YYYY-MM-DDTHH:mm".
function toLocalInput(iso) {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

// Adds a new event, or edits the one passed in. Seats of an existing event
// are changed only through "Add seats", so bookings are never overwritten.
export default function EventForm({ event, onClose, onSaved }) {
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category.toLowerCase() ?? 'concert',
    date: event ? toLocalInput(event.date) : '',
    price: event?.price ?? '',
    seatsAvailable: '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    const { seatsAvailable, ...details } = form
    const body = { ...details, date: new Date(form.date).toISOString(), price: Number(form.price) }
    if (!event) body.seatsAvailable = Number(seatsAvailable)
    try {
      await api(event ? `/api/events/${event.id}` : '/api/events', {
        method: event ? 'PUT' : 'POST',
        body,
      })
      onSaved(event ? 'Event updated' : 'Event added')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const field = (label, key, props) => (
    <label className="block text-sm font-medium text-gray-800">
      {label}
      <input required className={inputClass} value={form[key]} onChange={set(key)} {...props} />
    </label>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">{event ? 'Edit event' : 'Add event'}</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {field('Event code', 'code')}
          {field('Name', 'name')}
          {field('Venue', 'venue')}
          <label className="block text-sm font-medium text-gray-800">
            Category
            <select className={`${inputClass} capitalize`} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          {field('Date and time', 'date', { type: 'datetime-local' })}
          {field('Ticket price (₹)', 'price', { type: 'number', min: 0, step: 'any' })}
          {!event && field('Seats available', 'seatsAvailable', { type: 'number', min: 0, step: 1 })}
        </div>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Back
          </button>
          <button disabled={saving} className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
            {saving ? 'Saving...' : event ? 'Save changes' : 'Add event'}
          </button>
        </div>
      </form>
    </div>
  )
}