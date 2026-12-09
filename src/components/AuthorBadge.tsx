import { User } from 'lucide-react'
import type { Author } from '../types/agenda'

export function AuthorBadge({
  author,
  labelPrefix,
}: {
  author: Author
  labelPrefix?: string
}) {
  const colorClasses =
    author === 'Luis'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : 'bg-violet-50 text-violet-700 border-violet-200'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorClasses}`}
    >
      <User className="h-3 w-3" />
      <span>
        {labelPrefix ? `${labelPrefix}: ` : ''}
        {author}
      </span>
    </span>
  )
}
