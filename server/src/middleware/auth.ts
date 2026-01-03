import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { env } from "../config/env"

export interface AuthPayload {
  sub: string
  email: string
  role: "admin" | "editor" | "viewer"
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: "Unauthorized" })
  }
  const token = header.slice("Bearer ".length)
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload
    ;(req as any).auth = decoded
    next()
  } catch {
    return res.status(401).json({ success: false, error: "Invalid token" })
  }
}
