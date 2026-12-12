import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Icon from '../components/Icon'
import { formatDate, formatPrice, formatTime, startsIn } from '../lib/utils'
import Photo from '../components/Photo'
import { CATEGORY_IMAGES, HERO_IMAGE } from '../lib/images'

const CATEGORIES = [
  { key: 'concert', label: 'Concerts', sub: 'Live music experiences', icon: 'music', style: 'from-emerald-500 to-emerald-700' },
  { key: 'sports', label: 'Sports', sub: 'Epic sporting events', icon: 'trophy', style: 'from-teal-500 to-teal-700' },
  { key: 'conference', label: 'Conferences', sub: 'Learn and network', icon: 'presentation', style: 'from-green-500 to-green-700' },
  { key: 'theatre', label: 'Theatre', sub: 'Stage and performance', icon: 'star', style: 'from-lime-500 to-lime-700' },
]

const MARQUEE = ['Concerts', 'Sports', 'Conferences', 'Theatre', 'Instant booking', 'Easy cancellation']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api('/api/bookings/me'), api('/api/events')])
      .then(([bookings, events]) => setData({ bookings, events, now: Date.now() }))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
  if (!data) return <p className="text-gray-500">Loading...</p>

  const { bookings, events, now } = data
  const upcoming = bookings
    .filter((b) => b.status === 'CONFIRMED' && new Date(b.event.date).getTime() > now)
    .sort((a, b) => new Date(a.event.date) - new Date(b.event.date))
  const spent = bookings
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((sum, b) => sum + b.totalPrice, 0)

  const stats = [
    { label: 'Upcoming bookings', value: upcoming.length },
    { label: 'Tickets booked', value: upcoming.reduce((sum, b) => sum + b.tickets, 0) },
    { label: 'Total spent', value: formatPrice(spent) },
  ]

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-emerald-600 px-6 py-14 text-center text-white sm:py-20">
        <Photo src={HERO_IMAGE} className="absolute inset-0 h-full w-full opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/70 via-emerald-900/50 to-emerald-800/70" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-lime-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Book Your Favourite
            <span className="block text-emerald-200">Concerts &amp; Sports Tickets</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-emerald-50/80">
            Find live events, pick your tickets and book in seconds.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              Browse Events <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link
              to="/bookings"
              className="rounded-full border border-white/40 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              My Bookings
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold tabular-nums sm:text-3xl">{s.value}</p>
                <p className="text-xs text-emerald-100/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scrolling strip */}
      <div className="overflow-hidden rounded-2xl bg-emerald-700 py-3 text-white">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE].map((text, i) => (
            <span key={i} className="flex items-center gap-10 px-5 text-sm font-medium">
              {text}
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section>
        <h2 className="mb-4 text-xl font-semibold text-gray-900">Browse by category</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => {
                const count = events.filter((e) => e.category.toLowerCase() === c.key).length
                return (
                    <Link
                    key={c.key}
                    to={`/events?category=${c.key}`}
                    className={`group relative h-56 overflow-hidden rounded-2xl bg-gradient-to-br ${c.style} text-white shadow-sm`}
                    >
                    <Photo
                        src={CATEGORY_IMAGES[c.key]}
                        className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-900/40 to-transparent" />
                    <div className="relative flex h-full flex-col justify-between p-5">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                        <Icon name={c.icon} />
                        </span>
                        <div>
                        <h3 className="text-lg font-semibold">{c.label}</h3>
                        <p className="text-sm text-white/80">{c.sub}</p>
                        <p className="mt-2 text-xs font-medium text-white/90">{count} upcoming</p>
                        </div>
                    </div>
                    </Link>
                )
            })}
        </div>
      </section>

      {/* Upcoming events */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Happening soon</h2>
            <p className="text-sm text-gray-500">The next events you can book</p>
          </div>
          <Link to="/events" className="text-sm font-medium text-emerald-600 hover:underline">View all</Link>
        </div>
        {events.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
            No upcoming events.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {events.slice(0, 3).map((e) => (
                <article key={e.id} className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="relative h-36 bg-gradient-to-br from-emerald-500 to-emerald-700">
                    <Photo src={CATEGORY_IMAGES[e.category.toLowerCase()]} className="h-full w-full" />
                    <span className="absolute left-3 top-3 rounded-md bg-white/90 px-2.5 py-1 text-xs font-medium capitalize text-emerald-700">
                        {e.category}
                    </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-semibold text-gray-900">{e.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                        <Icon name="pin" className="h-4 w-4" />
                        {e.venue}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                        <Icon name="calendar" className="h-4 w-4" />
                        {formatDate(e.date)} · {formatTime(e.date)}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
                        <span className="font-semibold text-emerald-600">{formatPrice(e.price)}</span>
                        <Link to="/events" className="text-sm font-medium text-emerald-600 hover:underline">
                        Book now
                        </Link>
                    </div>
                    </div>
                </article>
            ))}
          </div>
        )}
      </section>

      {/* My upcoming bookings */}
      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Your upcoming bookings</h2>
          <Link to="/bookings" className="text-sm font-medium text-emerald-600 hover:underline">View all</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-gray-500">You have no upcoming bookings yet.</p>
            <Link to="/events" className="mt-3 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700">
              Browse events
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {upcoming.map((b, i) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="flex items-center gap-2 font-medium text-gray-900">
                    {b.event.name}
                    {i === 0 && (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        Next · {startsIn(b.event.date, now)}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(b.event.date)} · {formatTime(b.event.date)} · {b.event.venue}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatPrice(b.totalPrice)}</p>
                  <p className="text-xs text-gray-500">
                    {b.tickets} ticket{b.tickets > 1 ? 's' : ''} · #{b.id}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}