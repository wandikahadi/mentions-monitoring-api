import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pool } from './../db/pool.ts';

async function migrate() {
    const migrationPath = resolve(
        process.cwd(),
        'src/db/migrations/001_create_mentions_table.sql',
    )

    const sql = await readFile(migrationPath, 'utf8')

    try {
        await pool.query(sql)

        console.log('Migration completed successfully.')
    } catch (error) {
        console.error('Migration failed:', error)
        process.exitCode = 1
    } finally {
        await pool.end()
    }
}

migrate()