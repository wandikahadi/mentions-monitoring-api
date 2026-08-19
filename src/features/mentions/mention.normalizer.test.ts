import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { normalizeMention } from './mention.normalizer.js'

describe('normalizeMention', () => {
  it('normalizes source aliases', () => {
    const result = normalizeMention({
      external_id: 'str-99120',
      source: 'The Star',
      title: 'Test',
      content: 'Hello',
      url: 'https://example.com',
      author: 'John',
      published_at: '2026-08-10T08:15:00Z',
      engagement: 412,
    })

    assert.equal(result.source, 'the_star')
  })

  it('removes html and decodes entities', () => {
    const result = normalizeMention({
      external_id: 'nst-40130',
      source: 'New Straits Times',
      title: 'Flood',
      content:
        '<p>Hello &quot;world&quot;</p><script>alert(1)</script>',
      url: 'https://example.com',
      author: 'John',
      published_at: '2026-08-13T11:20:00Z',
      engagement: 100,
    })

    assert.equal(result.content, 'Hello "world"')
  })

  it('normalizes engagement strings', () => {
    const result = normalizeMention({
      external_id: 'fb-001',
      source: 'Facebook',
      title: '',
      content: 'Test',
      url: 'https://example.com',
      author: null,
      published_at: null,
      engagement: '3,402',
    })

    assert.equal(result.engagement, 3402)
    assert.equal(result.title, null)
  })

  it('normalizes unix timestamps', () => {
    const result = normalizeMention({
      external_id: 'nst-40088',
      source: 'New Straits Times',
      title: 'MRT',
      content: 'Test',
      url: 'https://example.com',
      author: 'John',
      published_at: 1786435200,
      engagement: 88,
    })

    assert.equal(
      result.publishedAt?.toISOString(),
      '2026-08-11T00:00:00.000Z',
    )
  })
})