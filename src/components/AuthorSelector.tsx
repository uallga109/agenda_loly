import { AUTHORS } from '../types/agenda'
import type { Author } from '../types/agenda'

interface AuthorSelectorProps {
  label: string
  value: Author
  onChange: (author: Author) => void
}

export function AuthorSelector({ label, value, onChange }: AuthorSelectorProps) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </span>
      <div className="grid grid-cols-2 gap-2">
        {AUTHORS.map((author) => {
          const selected = value === author
          return (
            <button
              key={author}
              type="button"
              onClick={() => onChange(author)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                selected
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {author}
            </button>
          )
        })}
      </div>
    </div>
  )
}
