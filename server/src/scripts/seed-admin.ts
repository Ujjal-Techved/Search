import { query } from "../db/pool"
import bcrypt from "bcrypt"

async function seed() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@milisearch.local"
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@12345"
  const adminName = process.env.SEED_ADMIN_NAME || "Admin"

  const { rows } = await query<{ id: string }>("SELECT id FROM users WHERE email = $1", [adminEmail])
  if (rows.length > 0) {
    console.log("Admin already exists:", adminEmail)
    return
  }
  const hash = await bcrypt.hash(adminPassword, 10)
  await query(
    `INSERT INTO users (name, email, password_hash, role, level, status)
     VALUES ($1,$2,$3,'admin','admin','active')`,
    [adminName, adminEmail, hash]
  )
  console.log("Seeded admin user:", adminEmail)
}

seed().catch((e) => {
  console.error(e)
  process.exit(1)
})
