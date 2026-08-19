import type { FastifyInstance } from 'fastify'

import {
    ingestMentions,
    searchMentions,
} from './mention.service.js'

import {
    parseMentionListQuery,
} from './mention.query.js'

import type {
    MentionListQuery,
    RawMention,
} from './mention.types.js'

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
                const result = await ingestMentions(
                    request.body,
                )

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

    app.get<{
        Querystring: MentionListQuery
    }>(
        '/mentions',
        async (request, reply) => {
            try {
                const query =
                    parseMentionListQuery(request.query)

                const result =
                    await searchMentions(query)

                return reply.status(200).send(result)
            } catch (error) {
                const message =
                    error instanceof Error
                        ? error.message
                        : 'Failed to search mentions'

                return reply.status(400).send({
                    error: message,
                })
            }
        },
    )
}