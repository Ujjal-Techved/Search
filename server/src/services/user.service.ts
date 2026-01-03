import { query } from "../db/pool"
import type { DBUser } from "../models/user.model"
import bcrypt from "bcrypt"

export async function findUserByEmail(email: string): Promise<DBUser | null> {
  const { rows } = await query<DBUser>("SELECT * FROM users WHERE email = $1", [email])
  return rows[0] || null
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash)
}

export async function listUsers(): Promise<DBUser[]> {
  const { rows } = await query<DBUser>("SELECT * FROM users ORDER BY created_at DESC")
  return rows
}

export async function createUser(input: {
  name: string
  email: string
  password: string
  role: "admin" | "editor" | "viewer"
  level: "admin" | "domain"
  assigned_domain?: string | null
}): Promise<DBUser> {
  const hash = await bcrypt.hash(input.password, 10)
  const { rows } = await query<DBUser>(
    `INSERT INTO users (name, email, password_hash, role, level, assigned_domain, status)
     VALUES ($1,$2,$3,$4,$5,$6,'active')
     RETURNING *`,
    [input.name, input.email, hash, input.role, input.level, input.assigned_domain || null]
  )
  return rows[0]
}

export async function deleteUser(id: string): Promise<void> {
  await query("DELETE FROM users WHERE id = $1", [id])
}
