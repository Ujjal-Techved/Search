import { Pool } from "pg"
import { env } from "../config/env"

export const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  ssl: env.db.ssl as any,
})

export async function query<T = any>(text: string, params?: any[]): Promise<{ rows: T[]; rowCount?: number }>{
  const client = await pool.connect()
  try {
    const res = await client.query(text, params)
    return { rows: res.rows as T[] }
  } finally {
    client.release()
  }
}
