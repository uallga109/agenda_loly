import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { TaskForm } from '../components/TaskForm'
import { useAgenda } from '../context/useAgenda'
import type { TaskInput } from '../types/agenda'

export function CreateTaskPage() {
  const { addTask } = useAgenda()
  const navigate = useNavigate()

  const handleCreate = async (values: TaskInput) => {
    const ok = await addTask(values)
    if (ok) {
      navigate('/')
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a la página principal</span>
        </button>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Crear tarea
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Completa los datos para publicar una nueva tarea en la agenda.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-7">
        <TaskForm
          submitLabel="Publicar tarea"
          onSubmit={handleCreate}
          onCancel={() => navigate('/')}
        />
      </div>
    </div>
  )
}
