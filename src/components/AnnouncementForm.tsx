import { useState } from 'react'
import type { FormEvent } from 'react'
import type { AnnouncementInput, Author } from '../types/agenda'
import { getTodayISO } from '../utils/date'
import { AuthorSelector } from './AuthorSelector'
import { InteractiveCalendar } from './InteractiveCalendar'

interface AnnouncementFormProps {
  initialValues?: AnnouncementInput
  submitLabel: string
  onSubmit: (values: AnnouncementInput) => void | Promise<void>
  onCancel?: () => void
  compactCalendar?: boolean
}

export function AnnouncementForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  compactCalendar = false,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(
    initialValues?.description ?? '',
  )
  const [createdBy, setCreatedBy] = useState<Author>(
    initialValues?.createdBy ?? 'Luis',
  )
  const [date, setDate] = useState(initialValues?.date ?? getTodayISO())
  const [titleError, setTitleError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    if (!title.trim()) {
      setTitleError('El título del anuncio es obligatorio.')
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
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="announcement-title"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Título <span className="text-red-500">*</span>
        </label>
        <input
          id="announcement-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (titleError && e.target.value.trim()) {
              setTitleError('')
            }
          }}
          placeholder="Ej. Aviso importante, plan del fin de semana..."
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

      <div>
        <label
          htmlFor="announcement-description"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Descripción{' '}
          <span className="font-normal text-slate-400">(opcional)</span>
        </label>
        <textarea
          id="announcement-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Escribe el detalle del anuncio..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        />
      </div>

      <AuthorSelector
        label="Creado por"
        value={createdBy}
        onChange={setCreatedBy}
      />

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
