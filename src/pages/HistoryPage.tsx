import { useState } from 'react'
import { Calendar, CheckCircle2, History, RotateCcw, Trash2 } from 'lucide-react'
import { AuthorBadge } from '../components/AuthorBadge'
import { ConfirmModal } from '../components/ConfirmModal'
import { useAgenda } from '../context/useAgenda'
import { URGENCY_MAP } from '../types/agenda'
import type { Task } from '../types/agenda'
import { formatDateTime, formatDisplayDate } from '../utils/date'

export function HistoryPage() {
  const {
    completedTasks,
    loading,
    restoreTask,
    deleteTask,
    clearCompletedTasks,
  } = useAgenda()
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const handleConfirmDelete = async () => {
    if (!deletingTask) return
    const ok = await deleteTask(deletingTask.id)
    if (ok) {
      setDeletingTask(null)
    }
  }

  const handleClearAll = async () => {
    const ok = await clearCompletedTasks()
    if (ok) {
      setConfirmClearAll(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Historial de completadas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Registro de todas las tareas marcadas como completadas.
          </p>
        </div>

        {completedTasks.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            <span>Vaciar historial</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : completedTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <History className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            El historial está vacío
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Cuando marques una tarea como completada aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {completedTasks.map((task) => {
            const urgencyInfo = URGENCY_MAP[task.urgency]
            return (
              <article
                key={task.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
              >
                <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${urgencyInfo.badgeClass}`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${urgencyInfo.dotClass}`}
                          aria-hidden="true"
                        />
                        {urgencyInfo.label}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        Fecha: {formatDisplayDate(task.date)}
                      </span>

                      <AuthorBadge
                        author={task.createdBy}
                        labelPrefix="Creada por"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <h3 className="text-base font-semibold text-slate-700 line-through decoration-slate-400">
                        {task.title}
                      </h3>
                    </div>

                    {task.description && (
                      <p className="whitespace-pre-line text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}

                    {task.completedAt && (
                      <p className="text-xs text-slate-400">
                        Completada el {formatDateTime(task.completedAt)}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void restoreTask(task.id)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                      title="Devolver a tareas pendientes"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restaurar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingTask(task)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      title="Eliminar del historial"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingTask)}
        title="Eliminar del historial"
        message={
          deletingTask
            ? `¿Seguro que quieres borrar definitivamente "${deletingTask.title}" del historial?`
            : ''
        }
        confirmLabel="Eliminar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />

      <ConfirmModal
        open={confirmClearAll}
        title="Vaciar historial"
        message="¿Seguro que quieres eliminar todas las tareas completadas del historial? Esta acción no se puede deshacer."
        confirmLabel="Vaciar todo"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  )
}
