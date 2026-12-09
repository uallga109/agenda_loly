import { randomUUID } from 'node:crypto'
import {
  ensureSchema,
  errorResponse,
  getSql,
  jsonResponse,
  mapPropertyItemRow,
  normalizeHttpUrl,
} from './_db.js'

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const propertyId =
      typeof body.propertyId === 'string' ? body.propertyId.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const url = normalizeHttpUrl(body.url)

    if (!propertyId) {
      return errorResponse('Falta la propiedad asociada.', 400)
    }
    if (!name) {
      return errorResponse('El nombre del elemento es obligatorio.', 400)
    }
    if (!url) {
      return errorResponse('Introduce un enlace válido (https://...).', 400)
    }

    await ensureSchema()
    const sql = getSql()

    const existing = await sql`
      SELECT id FROM properties WHERE id = ${propertyId}
    `
    if (existing.length === 0) {
      return errorResponse('Propiedad no encontrada.', 404)
    }

    const id = randomUUID()
    const rows = await sql`
      INSERT INTO property_items (id, property_id, name, url)
      VALUES (${id}, ${propertyId}, ${name}, ${url})
      RETURNING id, property_id, name, url, created_at
    `

    return jsonResponse({ item: mapPropertyItemRow(rows[0]) }, 201)
  } catch (error) {
    console.error('POST /api/property-items error:', error)
    return errorResponse('No se pudo añadir el elemento.')
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const url = normalizeHttpUrl(body.url)

    if (!id) {
      return errorResponse('Falta el identificador del elemento.', 400)
    }
    if (!name) {
      return errorResponse('El nombre del elemento es obligatorio.', 400)
    }
    if (!url) {
      return errorResponse('Introduce un enlace válido (https://...).', 400)
    }

    await ensureSchema()
    const sql = getSql()

    const rows = await sql`
      UPDATE property_items
      SET name = ${name}, url = ${url}
      WHERE id = ${id}
      RETURNING id, property_id, name, url, created_at
    `

    if (rows.length === 0) {
      return errorResponse('Elemento no encontrado.', 404)
    }

    return jsonResponse({ item: mapPropertyItemRow(rows[0]) })
  } catch (error) {
    console.error('PATCH /api/property-items error:', error)
    return errorResponse('No se pudo actualizar el elemento.')
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return errorResponse('Falta el identificador del elemento.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    await sql`DELETE FROM property_items WHERE id = ${id}`
    return jsonResponse({ ok: true })
  } catch (error) {
    console.error('DELETE /api/property-items error:', error)
    return errorResponse('No se pudo eliminar el elemento.')
  }
}
