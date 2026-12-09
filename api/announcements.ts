import { randomUUID } from 'node:crypto'
import {
  ensureSchema,
  errorResponse,
  getSql,
  isValidAuthor,
  isValidIsoDate,
  jsonResponse,
  mapAnnouncementRow,
} from './_db.js'

export async function GET(): Promise<Response> {
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = await sql`
      SELECT id, title, description, created_by, date, created_at
      FROM announcements
      ORDER BY date DESC, created_at DESC
    `
    return jsonResponse({
      announcements: rows.map((row) => mapAnnouncementRow(row)),
    })
  } catch (error) {
    console.error('GET /api/announcements error:', error)
    return errorResponse('No se pudieron cargar los anuncios.')
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const description =
      typeof body.description === 'string' ? body.description.trim() : ''
    const createdBy = body.createdBy
    const date = body.date

    if (!title) {
      return errorResponse('El título del anuncio es obligatorio.', 400)
    }
    if (!isValidAuthor(createdBy)) {
      return errorResponse('Autor no válido.', 400)
    }
    if (!isValidIsoDate(date)) {
      return errorResponse('Fecha no válida.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    const id = randomUUID()

    const rows = await sql`
      INSERT INTO announcements (id, title, description, created_by, date)
      VALUES (${id}, ${title}, ${description}, ${createdBy}, ${date})
      RETURNING id, title, description, created_by, date, created_at
    `

    return jsonResponse({ announcement: mapAnnouncementRow(rows[0]) }, 201)
  } catch (error) {
    console.error('POST /api/announcements error:', error)
    return errorResponse('No se pudo crear el anuncio.')
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const description =
      typeof body.description === 'string' ? body.description.trim() : ''
    const createdBy = body.createdBy
    const date = body.date

    if (!id) {
      return errorResponse('Falta el identificador del anuncio.', 400)
    }
    if (!title) {
      return errorResponse('El título del anuncio es obligatorio.', 400)
    }
    if (!isValidAuthor(createdBy)) {
      return errorResponse('Autor no válido.', 400)
    }
    if (!isValidIsoDate(date)) {
      return errorResponse('Fecha no válida.', 400)
    }

    await ensureSchema()
    const sql = getSql()

    const rows = await sql`
      UPDATE announcements
      SET
        title = ${title},
        description = ${description},
        created_by = ${createdBy},
        date = ${date}
      WHERE id = ${id}
      RETURNING id, title, description, created_by, date, created_at
    `

    if (rows.length === 0) {
      return errorResponse('Anuncio no encontrado.', 404)
    }

    return jsonResponse({ announcement: mapAnnouncementRow(rows[0]) })
  } catch (error) {
    console.error('PATCH /api/announcements error:', error)
    return errorResponse('No se pudo actualizar el anuncio.')
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return errorResponse('Falta el identificador del anuncio.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    await sql`DELETE FROM announcements WHERE id = ${id}`
    return jsonResponse({ ok: true })
  } catch (error) {
    console.error('DELETE /api/announcements error:', error)
    return errorResponse('No se pudo eliminar el anuncio.')
  }
}
