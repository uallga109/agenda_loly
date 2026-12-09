import { createContext, useContext } from 'react'
import type {
  Announcement,
  AnnouncementInput,
  Property,
  PropertyItemInput,
  Task,
  TaskInput,
} from '../types/agenda'

export interface AgendaContextValue {
  activeTasks: Task[]
  completedTasks: Task[]
  announcements: Announcement[]
  properties: Property[]
  loading: boolean
  syncing: boolean
  error: string | null
  clearError: () => void
  refresh: () => Promise<void>
  addTask: (input: TaskInput) => Promise<boolean>
  updateTask: (id: string, input: TaskInput) => Promise<boolean>
  completeTask: (id: string) => Promise<boolean>
  restoreTask: (id: string) => Promise<boolean>
  deleteTask: (id: string) => Promise<boolean>
  clearCompletedTasks: () => Promise<boolean>
  addAnnouncement: (input: AnnouncementInput) => Promise<boolean>
  updateAnnouncement: (id: string, input: AnnouncementInput) => Promise<boolean>
  deleteAnnouncement: (id: string) => Promise<boolean>
  addProperty: (name: string) => Promise<boolean>
  updateProperty: (id: string, name: string) => Promise<boolean>
  deleteProperty: (id: string) => Promise<boolean>
  addPropertyItem: (
    propertyId: string,
    input: PropertyItemInput,
  ) => Promise<boolean>
  updatePropertyItem: (
    id: string,
    input: PropertyItemInput,
  ) => Promise<boolean>
  deletePropertyItem: (propertyId: string, id: string) => Promise<boolean>
}

export const AgendaContext = createContext<AgendaContextValue | null>(null)

export function useAgenda(): AgendaContextValue {
  const context = useContext(AgendaContext)
  if (!context) {
    throw new Error('useAgenda debe usarse dentro de AgendaProvider')
  }
  return context
}
