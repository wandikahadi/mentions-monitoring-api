import sanitizeHtml from 'sanitize-html'
import he from 'he'

import type {
    MentionSource,
    NormalizedMention,
    RawMention,
} from './mention.types.js'

const SOURCE_ALIASES: Record<string, MentionSource> = {
    'the star': 'the_star',
    thestar: 'the_star',

    'new straits times': 'new_straits_times',

    malaysiakini: 'malaysiakini',

    twitter: 'twitter',

    facebook: 'facebook',

    instagram: 'instagram',
}

function normalizeSource(value: unknown): MentionSource {
    if (typeof value !== 'string') {
        throw new Error('source must be a string')
    }

    const normalized = value.trim().toLowerCase()
    const source = SOURCE_ALIASES[normalized]

    if (!source) {
        throw new Error(`Unsupported source: ${value}`)
    }

    return source
}

function normalizeExternalId(value: unknown): string {
    if (typeof value !== 'string') {
        throw new Error('external_id must be a string')
    }

    const normalized = value.trim()

    if (!normalized) {
        throw new Error('external_id cannot be empty')
    }

    return normalized
}

function normalizeOptionalText(value: unknown): string | null {
    if (value === null || value === undefined) {
        return null
    }

    if (typeof value !== 'string') {
        throw new Error('Expected a string or null')
    }

    const normalized = value.trim()

    return normalized === '' ? null : normalized
}

function stripHtml(value: string): string {
    const withoutHtml = sanitizeHtml(value, {
        allowedTags: [],
        allowedAttributes: {},
    })

    return he.decode(withoutHtml).trim()
}

function normalizeContent(value: unknown): string {
    if (typeof value !== 'string') {
        throw new Error('content must be a string')
    }

    const normalized = value.trim()

    if (!normalized) {
        throw new Error('content cannot be empty')
    }

    return stripHtml(normalized)
}

function normalizeUrl(value: unknown): string | null {
    const normalized = normalizeOptionalText(value)

    if (!normalized) {
        return null
    }

    try {
        new URL(normalized)
        return normalized
    } catch {
        throw new Error(`Invalid URL: ${normalized}`)
    }
}

function normalizeUnixTimestamp(value: number): Date {
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`Invalid unix timestamp: ${value}`)
    }

    const date = new Date(value * 1000)

    if (Number.isNaN(date.getTime())) {
        throw new Error(`Invalid unix timestamp: ${value}`)
    }

    return date
}

function normalizeDateString(value: string): Date {
    const trimmed = value.trim()

    const date = new Date(trimmed)

    if (!Number.isNaN(date.getTime())) {
        return date
    }

    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed)

    if (match) {
        const [, day, month, year] = match

        const parsed = new Date(
            `${year}-${month}-${day}T00:00:00+08:00`,
        )

        if (!Number.isNaN(parsed.getTime())) {
            return parsed
        }
    }

    throw new Error(`Unsupported date format: ${value}`)
}

function normalizePublishedAt(value: unknown): Date | null {
    if (value === null || value === undefined || value === '') {
        return null
    }

    if (typeof value === 'number') {
        return normalizeUnixTimestamp(value)
    }

    if (typeof value !== 'string') {
        throw new Error(
            'published_at must be a string, number, or null',
        )
    }

    return normalizeDateString(value)
}

function normalizeEngagement(value: unknown): number {
    if (typeof value === 'number') {
        if (!Number.isSafeInteger(value) || value < 0) {
            throw new Error(`Invalid engagement: ${value}`)
        }

        return value
    }

    if (typeof value === 'string') {
        const normalized = value
            .trim()
            .replace(/,/g, '')

        if (!/^\d+$/.test(normalized)) {
            throw new Error(`Invalid engagement: ${value}`)
        }

        const number = Number(normalized)

        if (!Number.isSafeInteger(number)) {
            throw new Error(`Invalid engagement: ${value}`)
        }

        return number
    }

    throw new Error(
        'engagement must be a number or numeric string',
    )
}

export function normalizeMention(
    raw: RawMention,
): NormalizedMention {
    return {
        externalId: normalizeExternalId(raw.external_id),
        source: normalizeSource(raw.source),
        title: normalizeOptionalText(raw.title),
        content: normalizeContent(raw.content),
        url: normalizeUrl(raw.url),
        author: normalizeOptionalText(raw.author),
        publishedAt: normalizePublishedAt(raw.published_at),
        engagement: normalizeEngagement(raw.engagement),
    }
}