import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import { 
  listApiKeys, 
  getApiKeyById, 
  getApiKeysByDomainId,
  createApiKey, 
  deleteApiKey, 
  revokeApiKey
} from "../services/api-key.service"

export const apiKeysRouter = Router()

// Apply auth middleware to all API key routes
apiKeysRouter.use(requireAuth)

// List all API keys
apiKeysRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const apiKeys = await listApiKeys()
    return res.json({ success: true, data: apiKeys })
  } catch (error) {
    console.error("Error listing API keys:", error)
    return res.status(500).json({ success: false, error: "Failed to list API keys" })
  }
})

// Get API key by ID
apiKeysRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid API key ID" })
    }

    const apiKey = await getApiKeyById(id)
    if (!apiKey) {
      return res.status(404).json({ success: false, error: "API key not found" })
    }

    return res.json({ success: true, data: apiKey })
  } catch (error) {
    console.error("Error getting API key:", error)
    return res.status(500).json({ success: false, error: "Failed to get API key" })
  }
})

// List API keys by domain ID
apiKeysRouter.get("/domain/:domainId", async (req: Request, res: Response) => {
  try {
    const domainId = parseInt(req.params.domainId)
    if (isNaN(domainId)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    const apiKeys = await getApiKeysByDomainId(domainId)
    return res.json({ success: true, data: apiKeys })
  } catch (error) {
    console.error("Error listing API keys by domain:", error)
    return res.status(500).json({ success: false, error: "Failed to list API keys by domain" })
  }
})

// Create new API key
apiKeysRouter.post("/", async (req: Request, res: Response) => {
  try {
    const { name, domainId, scope = [] } = req.body || {}
    if (!name) {
      return res.status(400).json({ success: false, error: "Name is required" })
    }

    // Convert domainId to number or null
    let parsedDomainId: number | null = null
    if (domainId) {
      const parsed = parseInt(domainId)
      if (isNaN(parsed)) {
        return res.status(400).json({ success: false, error: "Invalid domain ID" })
      }
      parsedDomainId = parsed
    }

    const apiKey = await createApiKey({ 
      name, 
      domainId: parsedDomainId, 
      scope: Array.isArray(scope) ? scope : []
    })
    
    if (!apiKey) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    return res.status(201).json({ success: true, data: apiKey })
  } catch (error) {
    console.error("Error creating API key:", error)
    return res.status(500).json({ success: false, error: "Failed to create API key" })
  }
})

// Delete API key
apiKeysRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid API key ID" })
    }

    await deleteApiKey(id)
    return res.json({ success: true, message: "API key deleted successfully" })
  } catch (error) {
    console.error("Error deleting API key:", error)
    return res.status(500).json({ success: false, error: "Failed to delete API key" })
  }
})

// Revoke API key
apiKeysRouter.post("/:id/revoke", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid API key ID" })
    }

    const apiKey = await revokeApiKey(id)
    if (!apiKey) {
      return res.status(404).json({ success: false, error: "API key not found" })
    }

    return res.json({ success: true, data: apiKey })
  } catch (error) {
    console.error("Error revoking API key:", error)
    return res.status(500).json({ success: false, error: "Failed to revoke API key" })
  }
})
