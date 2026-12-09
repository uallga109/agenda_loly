import { randomUUID } from 'node:crypto'
import {
  ensureSchema,
  errorResponse,
  getSql,
  jsonResponse,
  mapPropertyItemRow,
} from './_db.js'
import type { PropertyItemRecord, PropertyRecord } from './_db.js'

export async function GET(): Promise<Response> {
  try {
    await ensureSchema()
    const sql = getSql()

    const [propertyRows, itemRows] = await Promise.all([
      sql`
        SELECT id, name, created_at
        FROM properties
        ORDER BY created_at DESC
      `,
      sql`
        SELECT id, property_id, name, url, created_at
        FROM property_items
        ORDER BY created_at ASC
      `,
    ])

    const itemsByProperty = new Map<string, PropertyItemRecord[]>()
    for (const row of itemRows) {
      const item = mapPropertyItemRow(row)
      const list = itemsByProperty.get(item.propertyId) ?? []
      list.push(item)
      itemsByProperty.set(item.propertyId, list)
    }

    const properties: PropertyRecord[] = propertyRows.map((row) => {
      const id = String(row.id)
      return {
        id,
        name: String(row.name),
        createdAt: new Date(String(row.created_at)).toISOString(),
        items: itemsByProperty.get(id) ?? [],
      }
    })

    return jsonResponse({ properties })
  } catch (error) {
    console.error('GET /api/properties error:', error)
    return errorResponse('No se pudieron cargar las propiedades.')
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const name = typeof body.name === 'string' ? body.name.trim() : ''

    if (!name) {
      return errorResponse('El nombre de la propiedad es obligatorio.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    const id = randomUUID()

    const rows = await sql`
      INSERT INTO properties (id, name)
      VALUES (${id}, ${name})
      RETURNING id, name, created_at
    `

    const row = rows[0]
    const property: PropertyRecord = {
      id: String(row.id),
      name: String(row.name),
      createdAt: new Date(String(row.created_at)).toISOString(),
      items: [],
    }

    return jsonResponse({ property }, 201)
  } catch (error) {
    console.error('POST /api/properties error:', error)
    return errorResponse('No se pudo crear la propiedad.')
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''

    if (!id) {
      return errorResponse('Falta el identificador de la propiedad.', 400)
    }
    if (!name) {
      return errorResponse('El nombre de la propiedad es obligatorio.', 400)
    }

    await ensureSchema()
    const sql = getSql()

    const rows = await sql`
      UPDATE properties
      SET name = ${name}
      WHERE id = ${id}
      RETURNING id, name, created_at
    `

    if (rows.length === 0) {
      return errorResponse('Propiedad no encontrada.', 404)
    }

    const row = rows[0]
    return jsonResponse({
      property: {
        id: String(row.id),
        name: String(row.name),
        createdAt: new Date(String(row.created_at)).toISOString(),
      },
    })
  } catch (error) {
    console.error('PATCH /api/properties error:', error)
    return errorResponse('No se pudo modificar la propiedad.')
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return errorResponse('Falta el identificador de la propiedad.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    await sql`DELETE FROM properties WHERE id = ${id}`
    return jsonResponse({ ok: true })
  } catch (error) {
    console.error('DELETE /api/properties error:', error)
    return errorResponse('No se pudo eliminar la propiedad.')
  }
}
