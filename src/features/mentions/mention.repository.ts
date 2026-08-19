import type { PoolClient } from 'pg'
import type { NormalizedMention } from './mention.types.js'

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