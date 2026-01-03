import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import { createUser, deleteUser, listUsers } from "../services/user.service"

export const usersRouter = Router()

usersRouter.use(requireAuth)

usersRouter.get("/", async (_req: Request, res: Response) => {
  const users = await listUsers()
  return res.json({ success: true, data: users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    level: u.level,
    assignedDomain: u.assigned_domain,
    status: u.status,
    lastLogin: u.last_login?.toISOString() ?? null,
    createdAt: u.created_at.toISOString(),
  })) })
})

usersRouter.post("/", async (req: Request, res: Response) => {
  const { name, email, password, role, level, assignedDomain } = req.body || {}
  if (!name || !email || !password || !role || !level) {
    return res.status(400).json({ success: false, error: "Missing required fields" })
  }
  const user = await createUser({ name, email, password, role, level, assigned_domain: assignedDomain ?? null })
  return res.status(201).json({ success: true, data: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    level: user.level,
    assignedDomain: user.assigned_domain,
    status: user.status,
    lastLogin: user.last_login?.toISOString() ?? null,
    createdAt: user.created_at.toISOString(),
  } })
})

usersRouter.delete("/:id", async (req: Request, res: Response) => {
  await deleteUser(req.params.id)
  return res.json({ success: true, message: "User deleted" })
})
