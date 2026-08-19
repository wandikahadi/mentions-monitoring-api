import type { PoolClient } from 'pg'
import type { NormalizedMention, ParsedMentionListQuery } from './mention.types.js'
import { pool } from '../../db/pool.ts'

export async function insertMention(
  client: PoolClient,
  mention: NormalizedMention,
): Promise<boolean> {
  const result = await client.query(
    `
      INSERT INTO mentions (
        external_id,
        source,
        title,
        content,
        url,
        author,
        published_at,
        engagement
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8
      )
      ON CONFLICT (source, external_id)
      DO NOTHING
      RETURNING id
    `,
    [
      mention.externalId,
      mention.source,
      mention.title,
      mention.content,
      mention.url,
      mention.author,
      mention.publishedAt,
      mention.engagement,
    ],
  )

  return result.rowCount === 1
}

export async function findMentions(
  query: ParsedMentionListQuery,
) {
  const conditions: string[] = []
  const values: unknown[] = []

  let parameterIndex = 1

  if (query.q) {
    conditions.push(`
      (
        title ILIKE $${parameterIndex}
        OR content ILIKE $${parameterIndex}
      )
    `)

    values.push(`%${query.q}%`)
    parameterIndex++
  }

  if (query.source) {
    conditions.push(
      `source = $${parameterIndex}`,
    )

    values.push(query.source)
    parameterIndex++
  }

  if (query.from) {
    conditions.push(
      `published_at >= $${parameterIndex}`,
    )

    values.push(query.from)
    parameterIndex++
  }

  if (query.to) {
    conditions.push(
      `published_at < $${parameterIndex}`,
    )

    values.push(query.to)
    parameterIndex++
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(' AND ')}`
      : ''

  const offset =
    (query.page - 1) * query.limit

  const dataValues = [
    ...values,
    query.limit,
    offset,
  ]

  const limitParameter = parameterIndex
  const offsetParameter = parameterIndex + 1

  const dataResult = await pool.query(
    `
      SELECT
        id,
        external_id,
        source,
        title,
        content,
        url,
        author,
        published_at,
        engagement,
        created_at,
        updated_at
      FROM mentions
      ${whereClause}
      ORDER BY
        published_at DESC NULLS LAST,
        id DESC
      LIMIT $${limitParameter}
      OFFSET $${offsetParameter}
    `,
    dataValues,
  )

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM mentions
      ${whereClause}
    `,
    values,
  )

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total,
  }
}