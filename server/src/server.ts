import express from "express"
import cors from "cors"
import { json } from "express"
import { env } from "./config/env"
import { authRouter } from "./web/auth.routes"
import { usersRouter } from "./web/users.routes"
import { tenantsRouter } from "./web/tenants.routes"
import { domainsRouter } from "./web/domains.routes"
import { apiKeysRouter } from "./web/api-keys.routes"
import { crawlerRouter } from "./web/crawler.routes"
import { searchRouter } from "./web/search.routes"
import { urlsRouter } from "./web/urls.routes"
import { activitiesRouter } from "./web/activities.routes"
import { initializeIndex } from "./services/meilisearch.service"

export function createServer() {
  const app = express()

  // Middleware
  app.use(cors())
  app.use(json())

  // Initialize MeiliSearch index
  initializeIndex(env.MEILISEARCH_INDEX_NAME)
    .catch(error => console.error("Error initializing MeiliSearch index:", error))

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, env: env.nodeEnv })
  })

  app.use("/api/auth", authRouter)
  app.use("/api/users", usersRouter)
  app.use("/api/tenants", tenantsRouter)
  app.use("/api/domains", domainsRouter)
  app.use("/api/api-keys", apiKeysRouter)
  app.use("/api/crawler", crawlerRouter)
  app.use("/api/search", searchRouter)
  app.use("/api/urls", urlsRouter)
  app.use("/api/activities", activitiesRouter)

  // Not found
  app.use((req, res) => {
    res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.path}` })
  })

  // Error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err)
    res.status(500).json({ success: false, error: "Internal server error" })
  })

  return app
}
