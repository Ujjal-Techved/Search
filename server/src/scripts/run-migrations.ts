import { query } from "../db/pool"
import fs from "fs"
import path from "path"

async function run() {
  const dir = path.resolve(process.cwd(), "migrations")
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".sql")).sort()
  for (const f of files) {
    const sql = fs.readFileSync(path.join(dir, f), "utf8")
    console.log(`Running migration: ${f}`)
    await query(sql)
  }
  console.log("Migrations completed")
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
