import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  Announcement,
  AnnouncementInput,
  Task,
  TaskInput,
} from '../types/agenda'
import { AgendaContext } from './useAgenda'
import type { AgendaContextValue } from './useAgenda'

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string
  } & T

  if (!response.ok) {
    throw new Error(payload.error ?? 'Error al conectar con el servidor.')
  }

  return payload
}

export function AgendaProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async (showSyncing = true) => {
    if (showSyncing) {
      setSyncing(true)
    }
    try {
      const [tasksRes, announcementsRes] = await Promise.all([
        apiRequest<{ tasks: Task[] }>('/api/tasks'),
        apiRequest<{ announcements: Announcement[] }>('/api/announcements'),
      ])
      setTasks(tasksRes.tasks)
      setAnnouncements(announcementsRes.announcements)
      setError(null)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudieron sincronizar los datos.'
      setError(message)
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadInitial = async () => {
      try {
        const [tasksRes, announcementsRes] = await Promise.all([
          apiRequest<{ tasks: Task[] }>('/api/tasks'),
          apiRequest<{ announcements: Announcement[] }>('/api/announcements'),
        ])
        if (!active) return
        setTasks(tasksRes.tasks)
        setAnnouncements(announcementsRes.announcements)
        setError(null)
      } catch (err) {
        if (!active) return
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudieron sincronizar los datos.'
        setError(message)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }
    void loadInitial()

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchAll(true)
      }
    }

    const handleFocus = () => {
      void fetchAll(true)
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', handleFocus)

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchAll(true)
      }
    }, 20_000)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', handleFocus)
      window.clearInterval(intervalId)
    }
  }, [fetchAll])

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
    () => [...announcements].sort((a, b) => b.date.localeCompare(a.date)),
    [announcements],
  )

  const runMutation = useCallback(
    async (action: () => Promise<void>): Promise<boolean> => {
      setSyncing(true)
      setError(null)
      try {
        await action()
        return true
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo guardar el cambio.'
        setError(message)
        return false
      } finally {
        setSyncing(false)
      }
    },
    [],
  )

  const addTask = useCallback(
    (input: TaskInput) =>
      runMutation(async () => {
        const { task } = await apiRequest<{ task: Task }>('/api/tasks', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        setTasks((prev) => [task, ...prev])
      }),
    [runMutation],
  )

  const updateTask = useCallback(
    (id: string, input: TaskInput) =>
      runMutation(async () => {
        const { task } = await apiRequest<{ task: Task }>('/api/tasks', {
          method: 'PATCH',
          body: JSON.stringify({ id, ...input }),
        })
        setTasks((prev) => prev.map((item) => (item.id === id ? task : item)))
      }),
    [runMutation],
  )

  const toggleTaskCompleted = useCallback(
    (id: string, completed: boolean) =>
      runMutation(async () => {
        const { task } = await apiRequest<{ task: Task }>('/api/tasks', {
          method: 'PATCH',
          body: JSON.stringify({ id, completed }),
        })
        setTasks((prev) => prev.map((item) => (item.id === id ? task : item)))
      }),
    [runMutation],
  )

  const completeTask = useCallback(
    (id: string) => toggleTaskCompleted(id, true),
    [toggleTaskCompleted],
  )

  const restoreTask = useCallback(
    (id: string) => toggleTaskCompleted(id, false),
    [toggleTaskCompleted],
  )

  const deleteTask = useCallback(
    (id: string) =>
      runMutation(async () => {
        await apiRequest<{ ok: boolean }>(
          `/api/tasks?id=${encodeURIComponent(id)}`,
          { method: 'DELETE' },
        )
        setTasks((prev) => prev.filter((item) => item.id !== id))
      }),
    [runMutation],
  )

  const clearCompletedTasks = useCallback(
    () =>
      runMutation(async () => {
        await apiRequest<{ ok: boolean }>('/api/tasks?scope=completed', {
          method: 'DELETE',
        })
        setTasks((prev) => prev.filter((item) => !item.completed))
      }),
    [runMutation],
  )

  const addAnnouncement = useCallback(
    (input: AnnouncementInput) =>
      runMutation(async () => {
        const { announcement } = await apiRequest<{
          announcement: Announcement
        }>('/api/announcements', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        setAnnouncements((prev) => [announcement, ...prev])
      }),
    [runMutation],
  )

  const updateAnnouncement = useCallback(
    (id: string, input: AnnouncementInput) =>
      runMutation(async () => {
        const { announcement } = await apiRequest<{
          announcement: Announcement
        }>('/api/announcements', {
          method: 'PATCH',
          body: JSON.stringify({ id, ...input }),
        })
        setAnnouncements((prev) =>
          prev.map((item) => (item.id === id ? announcement : item)),
        )
      }),
    [runMutation],
  )

  const deleteAnnouncement = useCallback(
    (id: string) =>
      runMutation(async () => {
        await apiRequest<{ ok: boolean }>(
          `/api/announcements?id=${encodeURIComponent(id)}`,
          { method: 'DELETE' },
        )
        setAnnouncements((prev) => prev.filter((item) => item.id !== id))
      }),
    [runMutation],
  )

  const value: AgendaContextValue = {
    activeTasks,
    completedTasks,
    announcements: sortedAnnouncements,
    loading,
    syncing,
    error,
    clearError: () => setError(null),
    refresh: () => fetchAll(true),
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
