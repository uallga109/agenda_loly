import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Building2,
  CalendarCheck2,
  ExternalLink,
  FolderOpen,
  History,
  LayoutDashboard,
  Megaphone,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react'
import { useAgenda } from '../context/useAgenda'
import { RESOURCES_FOLDER_URL } from '../types/agenda'

export function Sidebar() {
  const { activeTasks, completedTasks, announcements, properties } = useAgenda()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    {
      to: '/',
      label: 'Página principal',
      icon: LayoutDashboard,
      count: activeTasks.length,
      end: true,
    },
    {
      to: '/crear-tarea',
      label: 'Crear tarea',
      icon: PlusCircle,
    },
    {
      to: '/anuncios',
      label: 'Anuncios',
      icon: Megaphone,
      count: announcements.length,
    },
    {
      to: '/propiedades',
      label: 'Propiedades',
      icon: Building2,
      count: properties.length,
    },
    {
      to: '/historial',
      label: 'Historial',
      icon: History,
      count: completedTasks.length,
    },
  ]

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* App header */}
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-slate-900">
                Agenda
              </p>
              <p className="text-xs text-slate-500">Luis &amp; Loly</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Navegación principal" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          isActive
                            ? 'bg-white/15 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}

          <a
            href={RESOURCES_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <span className="flex items-center gap-3">
              <FolderOpen className="h-4 w-4 shrink-0" />
              <span>Recursos</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        </nav>
      </div>

      {/* Urgency legend in sidebar footer */}
      <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Urgencia
        </p>
        <ul className="space-y-1.5 text-xs text-slate-600">
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span>Poco urgente</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span>Medio urgente</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            <span>Muy urgente</span>
          </li>
        </ul>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <CalendarCheck2 className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-slate-900">
            Agenda · Luis &amp; Loly
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menú"
          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 border-r border-slate-200 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop fixed left sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {navContent}
        </div>
      </aside>
    </>
  )
}
