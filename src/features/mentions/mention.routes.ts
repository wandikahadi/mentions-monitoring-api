import type { FastifyInstance } from 'fastify'

import { ingestMentions } from './mention.service.js'
import type { RawMention } from './mention.types.js'

export async function mentionRoutes(
  app: FastifyInstance,
) {
  app.post<{ Body: RawMention[] }>(
    '/internal/mentions/bulk',
    async (request, reply) => {
      if (!Array.isArray(request.body)) {
        return reply.status(400).send({
          error: 'Request body must be an array',
        })
      }

      try {
        const result = await ingestMentions(request.body)

        return reply.status(200).send(result)
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to ingest mentions'

        return reply.status(400).send({
          error: message,
        })
      }
    },
  )
}