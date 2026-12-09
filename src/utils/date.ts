export const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export const WEEKDAYS_SHORT_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getTodayISO(): string {
  return toISODate(new Date())
}

export function addDaysISO(isoDate: string, days: number): string {
  const parsed = parseISODate(isoDate)
  parsed.setDate(parsed.getDate() + days)
  return toISODate(parsed)
}

export function parseISODate(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  const day = Number(dayStr)
  if (!year || !month || !day) {
    return new Date()
  }
  return new Date(year, month - 1, day)
}

export function formatDisplayDate(isoDate: string): string {
  const date = parseISODate(isoDate)
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatLongDate(isoDate: string): string {
  const date = parseISODate(isoDate)
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatDateTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export interface CalendarCell {
  iso: string
  day: number
  isCurrentMonth: boolean
  isToday: boolean
}

/**
 * Generates a 42-cell (6 weeks x 7 days) Monday-first calendar grid for a month.
 */
export function buildCalendarGrid(year: number, monthIndex: number): CalendarCell[] {
  const todayIso = getTodayISO()
  const firstOfMonth = new Date(year, monthIndex, 1)
  // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat -> convert to 0 = Mon ... 6 = Sun
  const startOffset = (firstOfMonth.getDay() + 6) % 7
  const gridStart = new Date(year, monthIndex, 1 - startOffset)

  const cells: CalendarCell[] = []
  for (let i = 0; i < 42; i++) {
    const current = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    )
    const iso = toISODate(current)
    cells.push({
      iso,
      day: current.getDate(),
      isCurrentMonth:
        current.getFullYear() === year && current.getMonth() === monthIndex,
      isToday: iso === todayIso,
    })
  }
  return cells
}
