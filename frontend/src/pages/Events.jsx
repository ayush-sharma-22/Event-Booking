import { useEffect, useState } from 'react'
import { api } from '../api'
import BookDialog from '../components/BookDialog'
import EventCard from '../components/EventCard'
import Filters from '../components/Filters'
import Icon from '../components/Icon'
import { useSearchParams } from 'react-router-dom'
import { EMPTY_FILTERS, buildQuery } from '../lib/utils'

const field =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

export default function Events() {
  const [params] = useSearchParams()
  const initial = { ...EMPTY_FILTERS, category: params.get('category') ?? '' }
  const [draft, setDraft] = useState(initial)
  const [applied, setApplied] = useState(initial)
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [toast, setToast] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    api(`/api/events/search${buildQuery(applied)}`)
      .then((data) => {
        if (cancelled) return
        setEvents(data)
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
    return () => { cancelled = true }
  }, [applied, reloadKey])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const apply = (e) => {
    e?.preventDefault()
    setApplied({ ...draft })
  }
  const reset = () => {
    setDraft(EMPTY_FILTERS)
    setApplied({ ...EMPTY_FILTERS })
  }
  const booked = (event, tickets) => {
    setSelected(null)
    setToast(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name}`)
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 top-20 z-50 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <form onSubmit={apply} className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_170px_170px_auto] md:items-end">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">Search events</label>
          <input
            placeholder="Event name"
            className={field}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">From date</label>
          <input type="date" className={field} value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">To date</label>
          <input type="date" className={field} value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
        </div>
        <button
          aria-label="Search"
          className="flex h-10 w-full items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 md:w-12"
        >
          <Icon name="search" />
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Filters draft={draft} setDraft={setDraft} onApply={apply} onReset={reset} />

        <section className="space-y-4">
          {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
          {!events && !error && <p className="text-gray-500">Loading events...</p>}
          {events && (
            <>
              <p className="text-sm text-gray-500">
                {events.length} upcoming event{events.length === 1 ? '' : 's'}
              </p>
              {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
                  No events match your filters.
                </div>
              ) : (
                events.map((e) => <EventCard key={e.id} event={e} onBook={setSelected} />)
              )}
            </>
          )}
        </section>
      </div>

      {selected && <BookDialog event={selected} onClose={() => setSelected(null)} onBooked={booked} />}
    </div>
  )
}