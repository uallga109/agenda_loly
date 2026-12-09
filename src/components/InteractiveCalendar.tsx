import { useMemo, useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  MONTH_NAMES_ES,
  WEEKDAYS_SHORT_ES,
  addDaysISO,
  buildCalendarGrid,
  formatLongDate,
  getTodayISO,
  parseISODate,
} from '../utils/date'

interface InteractiveCalendarProps {
  value: string // YYYY-MM-DD
  onChange: (isoDate: string) => void
  compact?: boolean
}

export function InteractiveCalendar({
  value,
  onChange,
  compact = false,
}: InteractiveCalendarProps) {
  const initialDate = useMemo(() => parseISODate(value), [value])
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())

  const cells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  )

  const goToPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goToNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const selectQuickDate = (targetIso: string) => {
    onChange(targetIso)
    const parsed = parseISODate(targetIso)
    setViewYear(parsed.getFullYear())
    setViewMonth(parsed.getMonth())
  }

  const todayIso = getTodayISO()
  const tomorrowIso = addDaysISO(todayIso, 1)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      {/* Selected date display + quick buttons */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
          <CalendarIcon className="h-4 w-4 text-slate-500" />
          <span>{formatLongDate(value)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => selectQuickDate(todayIso)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              value === todayIso
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => selectQuickDate(tomorrowIso)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              value === tomorrowIso
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Mañana
          </button>
        </div>
      </div>

      {/* Month & year header */}
      <div className="mb-2 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={goToPrevMonth}
          aria-label="Mes anterior"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="text-sm font-semibold text-slate-800">
          {MONTH_NAMES_ES[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          onClick={goToNextMonth}
          aria-label="Mes siguiente"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday labels */}
      <div className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAYS_SHORT_ES.map((day) => (
          <div
            key={day}
            className="py-1 text-xs font-semibold uppercase tracking-wide text-slate-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((cell) => {
          const isSelected = cell.iso === value
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => selectQuickDate(cell.iso)}
              className={`relative flex ${
                compact ? 'h-8' : 'h-9'
              } items-center justify-center rounded-lg text-sm transition-colors ${
                isSelected
                  ? 'bg-slate-900 font-semibold text-white shadow-xs'
                  : cell.isCurrentMonth
                    ? 'font-medium text-slate-700 hover:bg-slate-100'
                    : 'text-slate-300 hover:bg-slate-50 hover:text-slate-500'
              }`}
            >
              {cell.day}
              {cell.isToday && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue-600" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
