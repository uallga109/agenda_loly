import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  Announcement,
  AnnouncementInput,
  Task,
  TaskInput,
} from '../types/agenda'
import { AgendaContext } from './useAgenda'
import type { AgendaContextValue } from './useAgenda'

const TASKS_STORAGE_KEY = 'agenda_web_tasks_v1'
const ANNOUNCEMENTS_STORAGE_KEY = 'agenda_web_announcements_v1'

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : fallback
  } catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}

export function AgendaProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() =>
    loadFromStorage<Task>(TASKS_STORAGE_KEY, []),
  )
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    loadFromStorage<Announcement>(ANNOUNCEMENTS_STORAGE_KEY, []),
  )

  useEffect(() => {
    saveToStorage(TASKS_STORAGE_KEY, tasks)
  }, [tasks])

  useEffect(() => {
    saveToStorage(ANNOUNCEMENTS_STORAGE_KEY, announcements)
  }, [announcements])

  const activeTasks = useMemo(
    () => tasks.filter((task) => !task.completed),
    [tasks],
  )

  const completedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.completed)
        .sort((a, b) =>
          (b.completedAt ?? b.createdAt).localeCompare(
            a.completedAt ?? a.createdAt,
          ),
        ),
    [tasks],
  )

  const sortedAnnouncements = useMemo(
    () =>
      [...announcements].sort((a, b) => b.date.localeCompare(a.date)),
    [announcements],
  )

  const addTask = (input: TaskInput) => {
    const newTask: Task = {
      id: generateId(),
      title: input.title.trim(),
      description: input.description.trim(),
      createdBy: input.createdBy,
      date: input.date,
      urgency: input.urgency,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    setTasks((prev) => [newTask, ...prev])
  }

  const updateTask = (id: string, input: TaskInput) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: input.title.trim(),
              description: input.description.trim(),
              createdBy: input.createdBy,
              date: input.date,
              urgency: input.urgency,
            }
          : task,
      ),
    )
  }

  const completeTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: true,
              completedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }

  const restoreTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: false,
              completedAt: undefined,
            }
          : task,
      ),
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  const clearCompletedTasks = () => {
    setTasks((prev) => prev.filter((task) => !task.completed))
  }

  const addAnnouncement = (input: AnnouncementInput) => {
    const newAnnouncement: Announcement = {
      id: generateId(),
      title: input.title.trim(),
      description: input.description.trim(),
      createdBy: input.createdBy,
      date: input.date,
      createdAt: new Date().toISOString(),
    }
    setAnnouncements((prev) => [newAnnouncement, ...prev])
  }

  const updateAnnouncement = (id: string, input: AnnouncementInput) => {
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: input.title.trim(),
              description: input.description.trim(),
              createdBy: input.createdBy,
              date: input.date,
            }
          : item,
      ),
    )
  }

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id))
  }

  const value: AgendaContextValue = {
    activeTasks,
    completedTasks,
    announcements: sortedAnnouncements,
    addTask,
    updateTask,
    completeTask,
    restoreTask,
    deleteTask,
    clearCompletedTasks,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  }

  return (
    <AgendaContext.Provider value={value}>{children}</AgendaContext.Provider>
  )
}
