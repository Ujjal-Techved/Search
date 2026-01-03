import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import { 
  listDomains, 
  getDomainById, 
  getDomainsByTenantId,
  createDomain, 
  deleteDomain, 
  updateDomainStatus,
  triggerCrawl
} from "../services/domain.service"

export const domainsRouter = Router()

// Apply auth middleware to all domain routes
domainsRouter.use(requireAuth)

// List all domains
domainsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const domains = await listDomains()
    return res.json({ success: true, data: domains })
  } catch (error) {
    console.error("Error listing domains:", error)
    return res.status(500).json({ success: false, error: "Failed to list domains" })
  }
})

// Get domain by ID
domainsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    const domain = await getDomainById(id)
    if (!domain) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    return res.json({ success: true, data: domain })
  } catch (error) {
    console.error("Error getting domain:", error)
    return res.status(500).json({ success: false, error: "Failed to get domain" })
  }
})

// List domains by tenant ID
domainsRouter.get("/tenant/:tenantId", async (req: Request, res: Response) => {
  try {
    const tenantId = parseInt(req.params.tenantId)
    if (isNaN(tenantId)) {
      return res.status(400).json({ success: false, error: "Invalid tenant ID" })
    }

    const domains = await getDomainsByTenantId(tenantId)
    return res.json({ success: true, data: domains })
  } catch (error) {
    console.error("Error listing domains by tenant:", error)
    return res.status(500).json({ success: false, error: "Failed to list domains by tenant" })
  }
})

// Create new domain
domainsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const { url, tenantId } = req.body || {}
    if (!url || !tenantId) {
      return res.status(400).json({ success: false, error: "URL and tenant ID are required" })
    }

    const domain = await createDomain({ url, tenantId: parseInt(tenantId) })
    if (!domain) {
      return res.status(404).json({ success: false, error: "Tenant not found" })
    }

    return res.status(201).json({ success: true, data: domain })
  } catch (error) {
    console.error("Error creating domain:", error)
    return res.status(500).json({ success: false, error: "Failed to create domain" })
  }
})

// Delete domain
domainsRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    await deleteDomain(id)
    return res.json({ success: true, message: "Domain deleted successfully" })
  } catch (error) {
    console.error("Error deleting domain:", error)
    return res.status(500).json({ success: false, error: "Failed to delete domain" })
  }
})

// Update domain status
domainsRouter.patch("/:id/status", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    const { status } = req.body || {}
    if (!status || !["crawling", "indexed", "pending", "error"].includes(status)) {
      return res.status(400).json({ success: false, error: "Valid status is required" })
    }

    const domain = await updateDomainStatus(id, status)
    if (!domain) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    return res.json({ success: true, data: domain })
  } catch (error) {
    console.error("Error updating domain status:", error)
    return res.status(500).json({ success: false, error: "Failed to update domain status" })
  }
})

// Trigger crawl for a domain
domainsRouter.post("/:id/crawl", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    const domain = await triggerCrawl(id)
    if (!domain) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    return res.json({ success: true, data: domain })
  } catch (error) {
    console.error("Error triggering crawl:", error)
    return res.status(500).json({ success: false, error: "Failed to trigger crawl" })
  }
})
