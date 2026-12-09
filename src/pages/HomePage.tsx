import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckSquare,
  Megaphone,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import { AnnouncementCard } from '../components/AnnouncementCard'
import { ConfirmModal } from '../components/ConfirmModal'
import { Modal } from '../components/Modal'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import { useAgenda } from '../context/useAgenda'
import { AUTHORS, URGENCY_MAP, URGENCY_OPTIONS } from '../types/agenda'
import type { Author, Task, TaskInput, Urgency } from '../types/agenda'

type AuthorFilter = 'all' | Author
type UrgencyFilter = 'all' | Urgency
type SortMode = 'urgency' | 'date' | 'recent'

export function HomePage() {
  const {
    activeTasks,
    announcements,
    loading,
    completeTask,
    updateTask,
    deleteTask,
  } = useAgenda()

  const [authorFilter, setAuthorFilter] = useState<AuthorFilter>('all')
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>('urgency')

  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  const filteredTasks = useMemo(() => {
    const filtered = activeTasks.filter((task) => {
      if (authorFilter !== 'all' && task.createdBy !== authorFilter) {
        return false
      }
      if (urgencyFilter !== 'all' && task.urgency !== urgencyFilter) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      if (sortMode === 'urgency') {
        const diff = URGENCY_MAP[a.urgency].order - URGENCY_MAP[b.urgency].order
        if (diff !== 0) return diff
        return a.date.localeCompare(b.date)
      }
      if (sortMode === 'date') {
        return a.date.localeCompare(b.date)
      }
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [activeTasks, authorFilter, urgencyFilter, sortMode])

  const handleEditSubmit = async (values: TaskInput) => {
    if (!editingTask) return
    const ok = await updateTask(editingTask.id, values)
    if (ok) {
      setEditingTask(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTask) return
    const ok = await deleteTask(deletingTask.id)
    if (ok) {
      setDeletingTask(null)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Página principal
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tareas pendientes y anuncios publicados en la agenda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/anuncios"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
          >
            <Megaphone className="h-4 w-4 text-indigo-600" />
            <span>Anuncios</span>
          </Link>
          <Link
            to="/crear-tarea"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>Crear tarea</span>
          </Link>
        </div>
      </div>

      {/* Announcements highlight section */}
      {announcements.length > 0 && (
        <section aria-labelledby="announcements-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-indigo-600" />
              <h2
                id="announcements-heading"
                className="text-sm font-semibold uppercase tracking-wider text-slate-600"
              >
                Anuncios ({announcements.length})
              </h2>
            </div>
            <Link
              to="/anuncios"
              className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
            >
              Gestionar anuncios
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {announcements.slice(0, 4).map((announcement) => (
              <AnnouncementCard
                key={announcement.id}
                announcement={announcement}
                compact
              />
            ))}
          </div>
        </section>
      )}

      {/* Tasks section */}
      <section aria-labelledby="tasks-heading" className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-slate-600" />
            <h2
              id="tasks-heading"
              className="text-sm font-semibold uppercase tracking-wider text-slate-700"
            >
              Tareas creadas ({filteredTasks.length})
            </h2>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filtrar:</span>
            </div>

            <select
              aria-label="Filtrar por autor"
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value as AuthorFilter)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
            >
              <option value="all">Todos (Luis y Loly)</option>
              {AUTHORS.map((author) => (
                <option key={author} value={author}>
                  {author}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por urgencia"
              value={urgencyFilter}
              onChange={(e) =>
                setUrgencyFilter(e.target.value as UrgencyFilter)
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
            >
              <option value="all">Todas las urgencias</option>
              {URGENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Ordenar tareas"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none"
            >
              <option value="urgency">Orden: Urgencia</option>
              <option value="date">Orden: Fecha</option>
              <option value="recent">Orden: Más recientes</option>
            </select>
          </div>
        </div>

        {/* Task list or empty state */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        ) : activeTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <CheckSquare className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No hay tareas pendientes
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Crea una nueva tarea para organizaros entre Luis y Loly.
            </p>
            <Link
              to="/crear-tarea"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              <span>Crear primera tarea</span>
            </Link>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No hay tareas que coincidan con los filtros seleccionados.
            </p>
            <button
              type="button"
              onClick={() => {
                setAuthorFilter('all')
                setUrgencyFilter('all')
              }}
              className="mt-3 text-xs font-semibold text-slate-900 underline"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={(t) => {
                  void completeTask(t.id)
                }}
                onEdit={setEditingTask}
                onDelete={setDeletingTask}
              />
            ))}
          </div>
        )}
      </section>

      {/* Edit Task Modal */}
      <Modal
        open={Boolean(editingTask)}
        title="Modificar tarea"
        onClose={() => setEditingTask(null)}
      >
        {editingTask && (
          <TaskForm
            key={editingTask.id}
            initialValues={{
              title: editingTask.title,
              description: editingTask.description,
              createdBy: editingTask.createdBy,
              date: editingTask.date,
              urgency: editingTask.urgency,
            }}
            submitLabel="Guardar cambios"
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingTask(null)}
            compactCalendar
          />
        )}
      </Modal>

      {/* Delete Task Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deletingTask)}
        title="Eliminar tarea"
        message={
          deletingTask
            ? `¿Seguro que quieres eliminar definitivamente "${deletingTask.title}"? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar del todo"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  )
}
