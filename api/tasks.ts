import { randomUUID } from 'node:crypto'
import {
  ensureSchema,
  errorResponse,
  getSql,
  isValidAuthor,
  isValidIsoDate,
  isValidUrgency,
  jsonResponse,
  mapTaskRow,
} from './_db.js'

export async function GET(): Promise<Response> {
  try {
    await ensureSchema()
    const sql = getSql()
    const rows = await sql`
      SELECT id, title, description, created_by, date, urgency, completed, created_at, completed_at
      FROM tasks
      ORDER BY created_at DESC
    `
    return jsonResponse({
      tasks: rows.map((row) => mapTaskRow(row)),
    })
  } catch (error) {
    console.error('GET /api/tasks error:', error)
    return errorResponse('No se pudieron cargar las tareas.')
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
    const urgency = body.urgency

    if (!title) {
      return errorResponse('El título es obligatorio.', 400)
    }
    if (!isValidAuthor(createdBy)) {
      return errorResponse('Autor no válido.', 400)
    }
    if (!isValidIsoDate(date)) {
      return errorResponse('Fecha no válida.', 400)
    }
    if (!isValidUrgency(urgency)) {
      return errorResponse('Urgencia no válida.', 400)
    }

    await ensureSchema()
    const sql = getSql()
    const id = randomUUID()

    const rows = await sql`
      INSERT INTO tasks (id, title, description, created_by, date, urgency)
      VALUES (${id}, ${title}, ${description}, ${createdBy}, ${date}, ${urgency})
      RETURNING id, title, description, created_by, date, urgency, completed, created_at, completed_at
    `

    return jsonResponse({ task: mapTaskRow(rows[0]) }, 201)
  } catch (error) {
    console.error('POST /api/tasks error:', error)
    return errorResponse('No se pudo crear la tarea.')
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const id = typeof body.id === 'string' ? body.id.trim() : ''

    if (!id) {
      return errorResponse('Falta el identificador de la tarea.', 400)
    }

    await ensureSchema()
    const sql = getSql()

    // Case 1: toggle completion status
    if (typeof body.completed === 'boolean') {
      const rows = body.completed
        ? await sql`
            UPDATE tasks
            SET completed = TRUE, completed_at = NOW()
            WHERE id = ${id}
            RETURNING id, title, description, created_by, date, urgency, completed, created_at, completed_at
          `
        : await sql`
            UPDATE tasks
            SET completed = FALSE, completed_at = NULL
            WHERE id = ${id}
            RETURNING id, title, description, created_by, date, urgency, completed, created_at, completed_at
          `

      if (rows.length === 0) {
        return errorResponse('Tarea no encontrada.', 404)
      }
      return jsonResponse({ task: mapTaskRow(rows[0]) })
    }

    // Case 2: edit task attributes
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const description =
      typeof body.description === 'string' ? body.description.trim() : ''
    const createdBy = body.createdBy
    const date = body.date
    const urgency = body.urgency

    if (!title) {
      return errorResponse('El título es obligatorio.', 400)
    }
    if (!isValidAuthor(createdBy)) {
      return errorResponse('Autor no válido.', 400)
    }
    if (!isValidIsoDate(date)) {
      return errorResponse('Fecha no válida.', 400)
    }
    if (!isValidUrgency(urgency)) {
      return errorResponse('Urgencia no válida.', 400)
    }

    const rows = await sql`
      UPDATE tasks
      SET
        title = ${title},
        description = ${description},
        created_by = ${createdBy},
        date = ${date},
        urgency = ${urgency}
      WHERE id = ${id}
      RETURNING id, title, description, created_by, date, urgency, completed, created_at, completed_at
    `

    if (rows.length === 0) {
      return errorResponse('Tarea no encontrada.', 404)
    }

    return jsonResponse({ task: mapTaskRow(rows[0]) })
  } catch (error) {
    console.error('PATCH /api/tasks error:', error)
    return errorResponse('No se pudo actualizar la tarea.')
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const scope = url.searchParams.get('scope')
    const id = url.searchParams.get('id')

    await ensureSchema()
    const sql = getSql()

    if (scope === 'completed') {
      await sql`DELETE FROM tasks WHERE completed = TRUE`
      return jsonResponse({ ok: true })
    }

    if (!id) {
      return errorResponse('Falta el identificador de la tarea.', 400)
    }

    await sql`DELETE FROM tasks WHERE id = ${id}`
    return jsonResponse({ ok: true })
  } catch (error) {
    console.error('DELETE /api/tasks error:', error)
    return errorResponse('No se pudo eliminar la tarea.')
  }
}
