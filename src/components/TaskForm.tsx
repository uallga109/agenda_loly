import { useState } from 'react'
import type { FormEvent } from 'react'
import { URGENCY_OPTIONS } from '../types/agenda'
import type { Author, TaskInput, Urgency } from '../types/agenda'
import { getTodayISO } from '../utils/date'
import { AuthorSelector } from './AuthorSelector'
import { InteractiveCalendar } from './InteractiveCalendar'

interface TaskFormProps {
  initialValues?: TaskInput
  submitLabel: string
  onSubmit: (values: TaskInput) => void | Promise<void>
  onCancel?: () => void
  compactCalendar?: boolean
}

export function TaskForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  compactCalendar = false,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(
    initialValues?.description ?? '',
  )
  const [createdBy, setCreatedBy] = useState<Author>(
    initialValues?.createdBy ?? 'Luis',
  )
  const [date, setDate] = useState(initialValues?.date ?? getTodayISO())
  const [urgency, setUrgency] = useState<Urgency>(
    initialValues?.urgency ?? 'medium',
  )
  const [titleError, setTitleError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    if (!title.trim()) {
      setTitleError('El título es obligatorio.')
      return
    }
    setTitleError('')
    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        createdBy,
        date,
        urgency,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Título (obligatorio) */}
      <div>
        <label
          htmlFor="task-title"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Título <span className="text-red-500">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (titleError && e.target.value.trim()) {
              setTitleError('')
            }
          }}
          placeholder="Ej. Comprar material, llamar al técnico..."
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            titleError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-900/10'
          }`}
          autoFocus
        />
        {titleError && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{titleError}</p>
        )}
      </div>

      {/* Descripción (opcional) */}
      <div>
        <label
          htmlFor="task-description"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Descripción{' '}
          <span className="font-normal text-slate-400">(opcional)</span>
        </label>
        <textarea
          id="task-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Añade detalles o notas adicionales sobre la tarea..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      {/* Creada por + Urgencia */}
      <div className="grid gap-5 sm:grid-cols-2">
        <AuthorSelector
          label="Tarea creada por"
          value={createdBy}
          onChange={setCreatedBy}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-800">
            Urgencia
          </span>
          <div className="grid grid-cols-1 gap-2">
            {URGENCY_OPTIONS.map((option) => {
              const selected = urgency === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setUrgency(option.value)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-sm font-medium transition-all ${
                    selected
                      ? `ring-2 ${option.ringClass} text-slate-900`
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`h-3 w-3 shrink-0 rounded-full ${option.dotClass}`}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Fecha con calendario interactivo */}
      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-800">
          Fecha
        </span>
        <InteractiveCalendar
          value={date}
          onChange={setDate}
          compact={compactCalendar}
        />
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? 'Guardando...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
