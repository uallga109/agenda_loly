import { createContext, useContext } from 'react'
import type {
  Announcement,
  AnnouncementInput,
  Task,
  TaskInput,
} from '../types/agenda'

export interface AgendaContextValue {
  activeTasks: Task[]
  completedTasks: Task[]
  announcements: Announcement[]
  addTask: (input: TaskInput) => void
  updateTask: (id: string, input: TaskInput) => void
  completeTask: (id: string) => void
  restoreTask: (id: string) => void
  deleteTask: (id: string) => void
  clearCompletedTasks: () => void
  addAnnouncement: (input: AnnouncementInput) => void
  updateAnnouncement: (id: string, input: AnnouncementInput) => void
  deleteAnnouncement: (id: string) => void
}

export const AgendaContext = createContext<AgendaContextValue | null>(null)

export function useAgenda(): AgendaContextValue {
  const context = useContext(AgendaContext)
  if (!context) {
    throw new Error('useAgenda debe usarse dentro de AgendaProvider')
  }
  return context
}
