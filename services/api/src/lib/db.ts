import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from '@winandwin/db/schema'

const connect = (databaseUrl: string) => drizzle(neon(databaseUrl), { schema })

// The client only holds the URL and the schema map (no open connection), so
// one per isolate is enough: rebuilding it on every request costs CPU time.
let cached: { url: string; db: ReturnType<typeof connect> } | null = null

export function createDb(databaseUrl: string) {
  if (cached?.url !== databaseUrl) {
    cached = { url: databaseUrl, db: connect(databaseUrl) }
  }
  return cached.db
}
