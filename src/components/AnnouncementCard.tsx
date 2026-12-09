import { Calendar, Megaphone, Pencil, Trash2 } from 'lucide-react'
import type { Announcement } from '../types/agenda'
import { formatDisplayDate } from '../utils/date'
import { AuthorBadge } from './AuthorBadge'

interface AnnouncementCardProps {
  announcement: Announcement
  onEdit?: (announcement: Announcement) => void
  onDelete?: (announcement: Announcement) => void
  compact?: boolean
}

export function AnnouncementCard({
  announcement,
  onEdit,
  onDelete,
  compact = false,
}: AnnouncementCardProps) {
  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all hover:border-slate-300 ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              <Megaphone className="h-3 w-3" />
              Anuncio
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDisplayDate(announcement.date)}
            </span>

            <AuthorBadge
              author={announcement.createdBy}
              labelPrefix="Creado por"
            />
          </div>

          <h3 className="text-base font-semibold leading-snug text-slate-900">
            {announcement.title}
          </h3>

          {announcement.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {announcement.description}
            </p>
          )}
        </div>

        {(onEdit || onDelete) && (
          <div className="flex shrink-0 items-center gap-1.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(announcement)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Modificar</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(announcement)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
