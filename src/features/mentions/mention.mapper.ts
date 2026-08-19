import type { MentionRow } from "./mention.types.ts";

export function mapMention(
  row: MentionRow,
) {
  return {
    id: row.id,
    externalId: row.external_id,
    source: row.source,
    title: row.title,
    content: row.content,
    url: row.url,
    author: row.author,
    publishedAt: row.published_at,
    engagement: Number(row.engagement),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}