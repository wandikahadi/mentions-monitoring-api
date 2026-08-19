export interface RawMention {
    external_id: unknown
    source: unknown
    title: unknown
    content: unknown
    url: unknown
    author: unknown
    published_at: unknown
    engagement: unknown
}

export interface NormalizedMention {
    externalId: string
    source: MentionSource
    title: string | null
    content: string
    url: string | null
    author: string | null
    publishedAt: Date | null
    engagement: number
}

export type MentionSource =
    | 'the_star'
    | 'new_straits_times'
    | 'malaysiakini'
    | 'twitter'
    | 'facebook'
    | 'instagram'

export interface BulkIngestResult {
    processed: number
    inserted: number
    skipped: number
}

export interface MentionListQuery {
    q?: string
    source?: string
    from?: string
    to?: string
    page?: string
    limit?: string
}

export interface ParsedMentionListQuery {
    q?: string
    source?: MentionSource
    from?: Date
    to?: Date
    page: number
    limit: number
}