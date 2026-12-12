const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
]

const field =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

export default function Filters({ draft, setDraft, onApply, onReset }) {
  const set = (key) => (e) => setDraft({ ...draft, [key]: e.target.value })

  return (
    <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        <button type="button" onClick={onReset} className="text-sm font-medium text-emerald-600 hover:underline">
          Reset
        </button>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-5">
        <h3 className="mb-3 text-sm font-medium text-gray-900">Category</h3>
        <div className="space-y-2">
          {CATEGORIES.map((c) => (
            <label key={c.value} className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="radio"
                name="category"
                checked={draft.category === c.value}
                onChange={() => setDraft({ ...draft, category: c.value })}
                className="accent-emerald-600"
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-5">
        <h3 className="mb-3 text-sm font-medium text-gray-900">Price range (₹)</h3>
        <div className="flex items-center gap-2">
          <input type="number" min="0" placeholder="Min" className={field} value={draft.minPrice} onChange={set('minPrice')} />
          <span className="text-gray-400">–</span>
          <input type="number" min="0" placeholder="Max" className={field} value={draft.maxPrice} onChange={set('maxPrice')} />
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-5">
        <h3 className="mb-3 text-sm font-medium text-gray-900">Venue</h3>
        <input placeholder="e.g. Ahmedabad" className={field} value={draft.venue} onChange={set('venue')} />
      </div>

      <button
        type="button"
        onClick={onApply}
        className="mt-6 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Apply Filters
      </button>
    </aside>
  )
}