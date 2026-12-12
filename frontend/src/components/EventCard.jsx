import Icon from './Icon'
import { eventStatus, formatDate, formatPrice, formatTime } from '../lib/utils'

export default function EventCard({ event, onBook }) {
  const status = eventStatus(event)
  const label = { OPEN: 'Book', SOLD_OUT: 'Sold out', STARTED: 'Started' }[status]
  const fewLeft = status === 'OPEN' && event.seatsAvailable <= 10

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium capitalize text-emerald-700">
          {event.category}
        </span>
        {status === 'OPEN' && (
          <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${fewLeft ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
            {event.seatsAvailable} seats left
          </span>
        )}
        {status === 'SOLD_OUT' && (
          <span className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">Sold out</span>
        )}
        {status === 'STARTED' && (
          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">Started</span>
        )}
        <span className="ml-auto text-xs text-gray-400">{event.code}</span>
      </div>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{event.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
            <Icon name="pin" className="h-4 w-4" />
            {event.venue}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-3xl font-semibold tabular-nums text-gray-900">{formatTime(event.date)}</p>
          <p className="text-sm text-gray-500">{formatDate(event.date)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
        <p>
          <span className="text-xl font-semibold text-emerald-600">{formatPrice(event.price)}</span>
          <span className="text-sm text-gray-500"> / ticket</span>
        </p>
        <button
          disabled={status !== 'OPEN'}
          onClick={() => onBook(event)}
          className="rounded-lg bg-emerald-600 px-6 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
          {label}
        </button>
      </div>
    </article>
  )
}