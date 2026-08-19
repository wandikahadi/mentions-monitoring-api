import Fastify from 'fastify'

import { pool } from './db/pool.js'
import { mentionRoutes } from './features/mentions/mention.routes.js'
import { AppError } from './app-error.ts'

export function buildApp() {
    const app = Fastify({
        logger: true,
    })

    app.setErrorHandler(
        (error, request, reply) => {
            request.log.error(error)

            if (error instanceof AppError) {
                return reply.status(error.statusCode).send({
                    error: error.message,
                })
            }

            return reply.status(500).send({
                error: 'Internal server error',
            })
        },
    )

    app.get('/health', async () => {
        return {
            status: 'ok',
            message: 'Mentions API is running',
        }
    })

    app.get('/health/db', async () => {
        await pool.query('SELECT 1')

        return {
            status: 'ok',
            database: 'connected',
        }
    })

    app.register(mentionRoutes)

    return app
}