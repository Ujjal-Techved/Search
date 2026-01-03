import { Router, type Request, type Response } from "express"
import jwt from "jsonwebtoken"
import { env } from "../config/env"
import { findUserByEmail, verifyPassword } from "../services/user.service"

export const authRouter = Router()

authRouter.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ success: false, error: "Email and password are required" })

  const user = await findUserByEmail(email)
  if (!user) return res.status(401).json({ success: false, error: "Invalid credentials" })

  const ok = await verifyPassword(password, user.password_hash)
  if (!ok) return res.status(401).json({ success: false, error: "Invalid credentials" })

  const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.jwtSecret, { expiresIn: "1d" })
  return res.json({ success: true, data: { token, user: {
    id: user.id,
    email: user.email,
    name: user.name,
  } } })
})

authRouter.post("/logout", async (_req: Request, res: Response) => {
  // Stateless JWT; client should discard token
  res.json({ success: true, message: "Logged out" })
})
