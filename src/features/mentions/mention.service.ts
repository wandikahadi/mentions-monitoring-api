import { pool } from '../../db/pool.js'
import { normalizeMention } from './mention.normalizer.js'
import { insertMention } from './mention.repository.js'
import type {
  BulkIngestResult,
  RawMention,
} from './mention.types.js'

export async function ingestMentions(
  records: RawMention[],
): Promise<BulkIngestResult> {
  if (records.length === 0) {
    throw new Error('Request body must contain at least one mention')
  }

  const normalizedMentions = records.map((record, index) => {
    try {
      return normalizeMention(record)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unknown normalization error'

      throw new Error(
        `Invalid mention at index ${index}: ${message}`,
      )
    }
  })

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    let inserted = 0
    let skipped = 0

    for (const mention of normalizedMentions) {
      const wasInserted = await insertMention(
        client,
        mention,
      )

      if (wasInserted) {
        inserted += 1
      } else {
        skipped += 1
      }
    }

    await client.query('COMMIT')

    return {
      processed: records.length,
      inserted,
      skipped,
    }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}