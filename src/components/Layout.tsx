import type { ReactNode } from 'react'
import { AlertCircle, RefreshCw, X } from 'lucide-react'
import { useAgenda } from '../context/useAgenda'
import { Sidebar } from './Sidebar'

export function Layout({ children }: { children: ReactNode }) {
  const { error, clearError, refresh, syncing } = useAgenda()

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-5xl">
          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void refresh()}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100/50 disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                  />
                  <span>Reintentar</span>
                </button>
                <button
                  type="button"
                  onClick={clearError}
                  aria-label="Cerrar aviso"
                  className="rounded-lg p-1 text-red-500 hover:bg-red-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  )
}
