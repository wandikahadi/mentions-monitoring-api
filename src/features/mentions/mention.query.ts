import {
  normalizeSource,
} from './mention.source.js'

import type {
  MentionListQuery,
  ParsedMentionListQuery,
} from './mention.types.js'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

function parsePositiveInteger(
  value: string | undefined,
  fallback: number,
): number {
  if (value === undefined) {
    return fallback
  }

  const parsed = Number(value)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid pagination value: ${value}`)
  }

  return parsed
}

function parseDateOnly(
  value: string,
  field: string,
): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(
      `${field} must use YYYY-MM-DD format`,
    )
  }

  const date = new Date(`${value}T00:00:00.000Z`)

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ${field}: ${value}`)
  }

  return date
}

function addOneDay(date: Date): Date {
  const result = new Date(date)

  result.setUTCDate(result.getUTCDate() + 1)

  return result
}

export function parseMentionListQuery(
  query: MentionListQuery,
): ParsedMentionListQuery {
  const page = parsePositiveInteger(
    query.page,
    DEFAULT_PAGE,
  )

  const limit = parsePositiveInteger(
    query.limit,
    DEFAULT_LIMIT,
  )

  if (limit > MAX_LIMIT) {
    throw new Error(
      `limit must be between 1 and ${MAX_LIMIT}`,
    )
  }

  const q = query.q?.trim() || undefined

  const source = query.source
    ? normalizeSource(query.source)
    : undefined

  const from = query.from
    ? parseDateOnly(query.from, 'from')
    : undefined

  const to = query.to
    ? addOneDay(parseDateOnly(query.to, 'to'))
    : undefined

  if (from && to && from >= to) {
    throw new Error(
      '`from` must be earlier than or equal to `to`',
    )
  }

  return {
    q,
    source,
    from,
    to,
    page,
    limit,
  }
}