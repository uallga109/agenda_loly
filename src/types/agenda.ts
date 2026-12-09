export type Author = 'Luis' | 'Loly'

export type Urgency = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  createdBy: Author
  date: string // YYYY-MM-DD
  urgency: Urgency
  completed: boolean
  createdAt: string
  completedAt?: string
}

export type TaskInput = {
  title: string
  description: string
  createdBy: Author
  date: string
  urgency: Urgency
}

export interface Announcement {
  id: string
  title: string
  description: string
  createdBy: Author
  date: string // YYYY-MM-DD
  createdAt: string
}

export type AnnouncementInput = {
  title: string
  description: string
  createdBy: Author
  date: string
}

export interface PropertyItem {
  id: string
  propertyId: string
  name: string
  url: string
  createdAt: string
}

export interface Property {
  id: string
  name: string
  createdAt: string
  items: PropertyItem[]
}

export type PropertyItemInput = {
  name: string
  url: string
}

export const RESOURCES_FOLDER_URL =
  'https://drive.google.com/drive/u/0/folders/1eMk_59K11RH1JRqVBW2yR7wNrjjInRO9'

export const AUTHORS: Author[] = ['Luis', 'Loly']

export const URGENCY_OPTIONS: {
  value: Urgency
  label: string
  dotClass: string
  badgeClass: string
  ringClass: string
  order: number
}[] = [
  {
    value: 'low',
    label: 'Poco urgente',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ringClass: 'ring-emerald-500/20 border-emerald-500 bg-emerald-50/60',
    order: 3,
  },
  {
    value: 'medium',
    label: 'Medio urgente',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    ringClass: 'ring-amber-400/30 border-amber-500 bg-amber-50/60',
    order: 2,
  },
  {
    value: 'high',
    label: 'Muy urgente',
    dotClass: 'bg-red-500',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    ringClass: 'ring-red-500/20 border-red-500 bg-red-50/60',
    order: 1,
  },
]

export const URGENCY_MAP = Object.fromEntries(
  URGENCY_OPTIONS.map((option) => [option.value, option]),
) as Record<Urgency, (typeof URGENCY_OPTIONS)[number]>
