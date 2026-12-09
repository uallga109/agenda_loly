import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Building2,
  ExternalLink,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { ConfirmModal } from '../components/ConfirmModal'
import { Modal } from '../components/Modal'
import { useAgenda } from '../context/useAgenda'
import type { Property, PropertyItem, PropertyItemInput } from '../types/agenda'

interface PropertyFormProps {
  initialName?: string
  submitLabel: string
  onSubmit: (name: string) => Promise<void>
  onCancel: () => void
}

function PropertyForm({
  initialName = '',
  submitLabel,
  onSubmit,
  onCancel,
}: PropertyFormProps) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    if (!name.trim()) {
      setError('El nombre de la propiedad es obligatorio.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(name.trim())
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="property-name"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Nombre de la propiedad <span className="text-red-500">*</span>
        </label>
        <input
          id="property-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (error && e.target.value.trim()) {
              setError('')
            }
          }}
          placeholder="Ej. Piso Centro, Chalet Playa..."
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-900/10'
          }`}
          autoFocus
        />
        {error && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          Cancelar
        </button>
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

interface PropertyItemFormProps {
  initialValues?: PropertyItemInput
  submitLabel: string
  onSubmit: (values: PropertyItemInput) => Promise<void>
  onCancel: () => void
}

function isClientValidUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return false
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes('.') && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed
  try {
    const parsed = new URL(candidate)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function PropertyItemForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: PropertyItemFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [url, setUrl] = useState(initialValues?.url ?? '')
  const [nameError, setNameError] = useState('')
  const [urlError, setUrlError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return

    let hasError = false
    if (!name.trim()) {
      setNameError('El nombre es obligatorio.')
      hasError = true
    } else {
      setNameError('')
    }

    if (!isClientValidUrl(url)) {
      setUrlError('Introduce un enlace válido (ej. https://drive.google.com/...).')
      hasError = true
    } else {
      setUrlError('')
    }

    if (hasError) return

    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        url: url.trim(),
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="item-name"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Nombre <span className="text-red-500">*</span>
        </label>
        <input
          id="item-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (nameError && e.target.value.trim()) {
              setNameError('')
            }
          }}
          placeholder="Ej. Vídeo largo, Fotos, Dossier..."
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            nameError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-900/10'
          }`}
          autoFocus
        />
        {nameError && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{nameError}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="item-url"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Enlace <span className="text-red-500">*</span>
        </label>
        <input
          id="item-url"
          type="url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            if (urlError && isClientValidUrl(e.target.value)) {
              setUrlError('')
            }
          }}
          placeholder="https://drive.google.com/..."
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            urlError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-900/10'
          }`}
        />
        {urlError && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{urlError}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          Cancelar
        </button>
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

export function PropertiesPage() {
  const {
    properties,
    loading,
    addProperty,
    updateProperty,
    deleteProperty,
    addPropertyItem,
    updatePropertyItem,
    deletePropertyItem,
  } = useAgenda()

  const [creatingProperty, setCreatingProperty] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [deletingProperty, setDeletingProperty] = useState<Property | null>(
    null,
  )

  const [addingItemFor, setAddingItemFor] = useState<Property | null>(null)
  const [editingItem, setEditingItem] = useState<PropertyItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<PropertyItem | null>(null)

  const handleCreateProperty = async (name: string) => {
    const ok = await addProperty(name)
    if (ok) setCreatingProperty(false)
  }

  const handleUpdateProperty = async (name: string) => {
    if (!editingProperty) return
    const ok = await updateProperty(editingProperty.id, name)
    if (ok) setEditingProperty(null)
  }

  const handleConfirmDeleteProperty = async () => {
    if (!deletingProperty) return
    const ok = await deleteProperty(deletingProperty.id)
    if (ok) setDeletingProperty(null)
  }

  const handleCreateItem = async (values: PropertyItemInput) => {
    if (!addingItemFor) return
    const ok = await addPropertyItem(addingItemFor.id, values)
    if (ok) setAddingItemFor(null)
  }

  const handleUpdateItem = async (values: PropertyItemInput) => {
    if (!editingItem) return
    const ok = await updatePropertyItem(editingItem.id, values)
    if (ok) setEditingItem(null)
  }

  const handleConfirmDeleteItem = async () => {
    if (!deletingItem) return
    const ok = await deletePropertyItem(deletingItem.propertyId, deletingItem.id)
    if (ok) setDeletingItem(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Propiedades
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organiza cada propiedad y guarda dentro sus enlaces de Drive u otros
            materiales.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreatingProperty(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Crear propiedad</span>
        </button>
      </div>

      {/* Properties list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Building2 className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No hay propiedades creadas
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Crea una propiedad para guardar sus enlaces (vídeo largo, fotos,
            documentos...).
          </p>
          <button
            type="button"
            onClick={() => setCreatingProperty(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>Crear primera propiedad</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((property) => (
            <section
              key={property.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              {/* Property header */}
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {property.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {property.items.length === 0
                        ? 'Sin elementos todavía'
                        : `${property.items.length} ${
                            property.items.length === 1
                              ? 'elemento guardado'
                              : 'elementos guardados'
                          }`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddingItemFor(property)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Añadir enlace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProperty(property)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Modificar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProperty(property)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Eliminar</span>
                  </button>
                </div>
              </div>

              {/* Property items */}
              {property.items.length === 0 ? (
                <div className="pt-4 text-sm text-slate-500">
                  Pulsa <span className="font-medium text-slate-700">Añadir enlace</span> para guardar aquí elementos como <span className="italic">Vídeo largo</span>, fotos o carpetas de Drive.
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/50">
                  {property.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Link2 className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="font-medium text-slate-900">
                            {item.name}
                          </span>
                        </div>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex max-w-full items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                        >
                          <span className="truncate">{item.url}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Abrir</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Modificar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Create Property Modal */}
      <Modal
        open={creatingProperty}
        title="Crear propiedad"
        onClose={() => setCreatingProperty(false)}
        maxWidthClass="max-w-md"
      >
        <PropertyForm
          submitLabel="Crear propiedad"
          onSubmit={handleCreateProperty}
          onCancel={() => setCreatingProperty(false)}
        />
      </Modal>

      {/* Edit Property Modal */}
      <Modal
        open={Boolean(editingProperty)}
        title="Modificar propiedad"
        onClose={() => setEditingProperty(null)}
        maxWidthClass="max-w-md"
      >
        {editingProperty && (
          <PropertyForm
            key={editingProperty.id}
            initialName={editingProperty.name}
            submitLabel="Guardar cambios"
            onSubmit={handleUpdateProperty}
            onCancel={() => setEditingProperty(null)}
          />
        )}
      </Modal>

      {/* Delete Property Confirmation */}
      <ConfirmModal
        open={Boolean(deletingProperty)}
        title="Eliminar propiedad"
        message={
          deletingProperty
            ? `¿Seguro que quieres eliminar "${deletingProperty.name}" y todos sus enlaces guardados?`
            : ''
        }
        confirmLabel="Eliminar"
        onConfirm={handleConfirmDeleteProperty}
        onCancel={() => setDeletingProperty(null)}
      />

      {/* Add Item Modal */}
      <Modal
        open={Boolean(addingItemFor)}
        title={
          addingItemFor
            ? `Añadir enlace a ${addingItemFor.name}`
            : 'Añadir enlace'
        }
        onClose={() => setAddingItemFor(null)}
        maxWidthClass="max-w-lg"
      >
        <PropertyItemForm
          submitLabel="Guardar enlace"
          onSubmit={handleCreateItem}
          onCancel={() => setAddingItemFor(null)}
        />
      </Modal>

      {/* Edit Item Modal */}
      <Modal
        open={Boolean(editingItem)}
        title="Modificar enlace"
        onClose={() => setEditingItem(null)}
        maxWidthClass="max-w-lg"
      >
        {editingItem && (
          <PropertyItemForm
            key={editingItem.id}
            initialValues={{ name: editingItem.name, url: editingItem.url }}
            submitLabel="Guardar cambios"
            onSubmit={handleUpdateItem}
            onCancel={() => setEditingItem(null)}
          />
        )}
      </Modal>

      {/* Delete Item Confirmation */}
      <ConfirmModal
        open={Boolean(deletingItem)}
        title="Eliminar enlace"
        message={
          deletingItem
            ? `¿Seguro que quieres eliminar "${deletingItem.name}"?`
            : ''
        }
        confirmLabel="Eliminar"
        onConfirm={handleConfirmDeleteItem}
        onCancel={() => setDeletingItem(null)}
      />
    </div>
  )
}
