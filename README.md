# Mentions Monitoring API

Backend service for a media monitoring system technical assessment.

## Tech Stack

- Node.js
- TypeScript
- Fastify
- PostgreSQL

## Requirements

- Node.js 20+
- npm

## Installation

Clone the repository:

```bash
git clone <repository-url>
cd mentions-monitoring-api

### Duplicate Detection

A mention is considered a duplicate when the combination of
`source` and `external_id` is identical after source normalization.

For example:

source = "The Star"
external_id = "str-99120"

is normalized to:

source = "the_star"
external_id = "str-99120"

The database enforces this rule using a unique constraint on:

(source, external_id)

Bulk ingestion uses PostgreSQL `ON CONFLICT DO NOTHING`
to make retries idempotent.


### Assumptions

- `source + external_id` represents the identity of a mention.
- Missing `published_at` is stored as NULL.
- Records without `published_at` are excluded from daily statistics.
- `to` date filters are inclusive at the calendar-day level.
- API sorting is `published_at DESC NULLS LAST, id DESC`.
- Pagination uses offset-based pagination because the assessment
  explicitly requires page/limit semantics.


### Normalization

Before persistence:

- source names are trimmed and normalized
- HTML is stripped from content
- empty titles are stored as NULL
- engagement strings such as "3,402" become integers
- ISO, date-only, and Unix timestamp values are normalized to Date
- invalid values are rejected

### Trade-offs

#### Offset pagination

Offset pagination was chosen because the assessment explicitly asks
for page/limit pagination. Cursor pagination would be preferable for
very large datasets.

#### ILIKE search

The search endpoint uses PostgreSQL ILIKE for simplicity.
For a larger dataset, trigram or full-text indexes could be added.

#### Bulk insert

The current implementation inserts records individually inside
one transaction. This keeps the implementation easy to reason about.
For very large ingestion batches, PostgreSQL COPY or batched INSERTs
would be more appropriate.