import type { MentionSource } from './mention.types.js'

export const SOURCE_ALIASES: Record<string, MentionSource> = {
  'the star': 'the_star',
  thestar: 'the_star',

  'new straits times': 'new_straits_times',

  malaysiakini: 'malaysiakini',

  twitter: 'twitter',

  facebook: 'facebook',

  instagram: 'instagram',
}

export function normalizeSource(
  value: string,
): MentionSource {
  const normalized = value.trim().toLowerCase()

  const source = SOURCE_ALIASES[normalized]

  if (!source) {
    throw new Error(`Unsupported source: ${value}`)
  }

  return source
}