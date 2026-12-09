import { neon } from '@neondatabase/serverless'

export type Author = 'Luis' | 'Loly'
export type Urgency = 'low' | 'medium' | 'high'

export interface TaskRecord {
  id: string
  title: string
  description: string
  createdBy: Author
  date: string
  urgency: Urgency
  completed: boolean
  createdAt: string
  completedAt?: string
}

export interface AnnouncementRecord {
  id: string
  title: string
  description: string
  createdBy: Author
  date: string
  createdAt: string
}

export interface PropertyItemRecord {
  id: string
  propertyId: string
  name: string
  url: string
  createdAt: string
}

export interface PropertyRecord {
  id: string
  name: string
  createdAt: string
  items: PropertyItemRecord[]
}

let schemaPromise: Promise<void> | null = null

export function getSql() {
  const connectionString =
    process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? ''

  if (!connectionString) {
    throw new Error(
      'Falta la variable de entorno DATABASE_URL o POSTGRES_URL.',
    )
  }

  return neon(connectionString)
}

export async function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql()
      await sql`
        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          created_by TEXT NOT NULL CHECK (created_by IN ('Luis', 'Loly')),
          date TEXT NOT NULL,
          urgency TEXT NOT NULL CHECK (urgency IN ('low', 'medium', 'high')),
          completed BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          completed_at TIMESTAMPTZ
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS announcements (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          created_by TEXT NOT NULL CHECK (created_by IN ('Luis', 'Loly')),
          date TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS properties (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS property_items (
          id TEXT PRIMARY KEY,
          property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          url TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
    })().catch((error) => {
      schemaPromise = null
      throw error
    })
  }
  return schemaPromise
}

export function isValidAuthor(value: unknown): value is Author {
  return value === 'Luis' || value === 'Loly'
}

export function isValidUrgency(value: unknown): value is Urgency {
  return value === 'low' || value === 'medium' || value === 'high'
}

export function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function normalizeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes('.') && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.toString()
  } catch {
    return null
  }
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export function errorResponse(message: string, status = 500): Response {
  return jsonResponse({ error: message }, status)
}

export function mapTaskRow(row: Record<string, unknown>): TaskRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    createdBy: row.created_by as Author,
    date: String(row.date),
    urgency: row.urgency as Urgency,
    completed: Boolean(row.completed),
    createdAt: new Date(String(row.created_at)).toISOString(),
    completedAt: row.completed_at
      ? new Date(String(row.completed_at)).toISOString()
      : undefined,
  }
}

export function mapAnnouncementRow(
  row: Record<string, unknown>,
): AnnouncementRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    createdBy: row.created_by as Author,
    date: String(row.date),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export function mapPropertyItemRow(
  row: Record<string, unknown>,
): PropertyItemRecord {
  return {
    id: String(row.id),
    propertyId: String(row.property_id),
    name: String(row.name),
    url: String(row.url),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}
