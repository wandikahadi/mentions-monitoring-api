import type {
  MentionStatsQuery,
  ParsedMentionStatsQuery,
  StatsGroupBy,
} from './mention.types.js'

const DEFAULT_TOP = 10
const MAX_TOP = 100

function parseTop(value?: string): number {
  if (value === undefined) {
    return DEFAULT_TOP
  }

  const parsed = Number(value)

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error('top must be a positive integer')
  }

  if (parsed > MAX_TOP) {
    throw new Error(
      `top must be between 1 and ${MAX_TOP}`,
    )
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

export function parseMentionStatsQuery(
  query: MentionStatsQuery,
): ParsedMentionStatsQuery {
  if (
    query.group_by !== 'source' &&
    query.group_by !== 'day'
  ) {
    throw new Error(
      'group_by must be either source or day',
    )
  }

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
    groupBy: query.group_by as StatsGroupBy,
    from,
    to,
    top: parseTop(query.top),
  }
}