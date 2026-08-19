import Fastify from 'fastify'

import { pool } from './db/pool.js'
import { mentionRoutes } from './features/mentions/mention.routes.js'

export function buildApp() {
    const app = Fastify({
        logger: true,
    })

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