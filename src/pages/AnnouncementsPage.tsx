import { useState } from 'react'
import { Megaphone, Plus } from 'lucide-react'
import { AnnouncementCard } from '../components/AnnouncementCard'
import { AnnouncementForm } from '../components/AnnouncementForm'
import { ConfirmModal } from '../components/ConfirmModal'
import { Modal } from '../components/Modal'
import { useAgenda } from '../context/useAgenda'
import type { Announcement, AnnouncementInput } from '../types/agenda'

export function AnnouncementsPage() {
  const {
    announcements,
    loading,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useAgenda()

  const [isCreating, setIsCreating] = useState(false)
  const [editingItem, setEditingItem] = useState<Announcement | null>(null)
  const [deletingItem, setDeletingItem] = useState<Announcement | null>(null)

  const handleCreate = async (values: AnnouncementInput) => {
    const ok = await addAnnouncement(values)
    if (ok) {
      setIsCreating(false)
    }
  }

  const handleUpdate = async (values: AnnouncementInput) => {
    if (!editingItem) return
    const ok = await updateAnnouncement(editingItem.id, values)
    if (ok) {
      setEditingItem(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingItem) return
    const ok = await deleteAnnouncement(deletingItem.id)
    if (ok) {
      setDeletingItem(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Anuncios
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tablón de avisos compartidos entre Luis y Loly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo anuncio</span>
        </button>
      </div>

      {/* Announcements list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            Todavía no hay anuncios
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Publica un anuncio con título, descripción, fecha y quién lo crea.
          </p>
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>Crear primer anuncio</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((item) => (
            <AnnouncementCard
              key={item.id}
              announcement={item}
              onEdit={setEditingItem}
              onDelete={setDeletingItem}
            />
          ))}
        </div>
      )}

      {/* Create Announcement Modal */}
      <Modal
        open={isCreating}
        title="Nuevo anuncio"
        onClose={() => setIsCreating(false)}
      >
        <AnnouncementForm
          submitLabel="Publicar anuncio"
          onSubmit={handleCreate}
          onCancel={() => setIsCreating(false)}
          compactCalendar
        />
      </Modal>

      {/* Edit Announcement Modal */}
      <Modal
        open={Boolean(editingItem)}
        title="Modificar anuncio"
        onClose={() => setEditingItem(null)}
      >
        {editingItem && (
          <AnnouncementForm
            key={editingItem.id}
            initialValues={{
              title: editingItem.title,
              description: editingItem.description,
              createdBy: editingItem.createdBy,
              date: editingItem.date,
            }}
            submitLabel="Guardar cambios"
            onSubmit={handleUpdate}
            onCancel={() => setEditingItem(null)}
            compactCalendar
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        open={Boolean(deletingItem)}
        title="Eliminar anuncio"
        message={
          deletingItem
            ? `¿Seguro que quieres eliminar el anuncio "${deletingItem.title}"?`
            : ''
        }
        confirmLabel="Eliminar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
      />
    </div>
  )
}
