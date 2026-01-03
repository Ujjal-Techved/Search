export interface DBUser {
  id: number
  name: string
  email: string
  password_hash: string
  role: "admin" | "editor" | "viewer"
  level: "admin" | "domain"
  assigned_domain: string | null
  status: "active" | "inactive"
  last_login: Date | null
  created_at: Date
}
