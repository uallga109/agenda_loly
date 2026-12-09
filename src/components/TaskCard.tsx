import { Calendar, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import { URGENCY_MAP } from '../types/agenda'
import type { Task } from '../types/agenda'
import { formatDisplayDate } from '../utils/date'
import { AuthorBadge } from './AuthorBadge'

interface TaskCardProps {
  task: Task
  onComplete: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskCard({
  task,
  onComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const urgencyInfo = URGENCY_MAP[task.urgency]

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-slate-300 hover:shadow-xs sm:p-5">
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          {/* Urgency indicator + title */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${urgencyInfo.badgeClass}`}
              title={`Urgencia: ${urgencyInfo.label}`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${urgencyInfo.dotClass}`}
                aria-hidden="true"
              />
              {urgencyInfo.label}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDisplayDate(task.date)}
            </span>

            <AuthorBadge author={task.createdBy} labelPrefix="Creada por" />
          </div>

          <h3 className="text-base font-semibold leading-snug text-slate-900">
            {task.title}
          </h3>

          {task.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {task.description}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 pt-1 sm:pt-0">
          <button
            type="button"
            onClick={() => onComplete(task)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            title="Marcar como completada"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Completar</span>
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            title="Modificar tarea"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Modificar</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
            title="Eliminar tarea"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Eliminar</span>
          </button>
        </div>
      </div>
    </article>
  )
}
