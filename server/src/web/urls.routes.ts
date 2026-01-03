import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import * as urlService from "../services/url.service"

export const urlsRouter = Router()

// Apply auth middleware to all URL routes
urlsRouter.use(requireAuth)

/**
 * List all URLs
 * GET /api/urls
 */
urlsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const urls = await urlService.listURLs()
    return res.json({ success: true, data: urls })
  } catch (error) {
    console.error("Error listing URLs:", error)
    return res.status(500).json({ success: false, error: "Failed to list URLs" })
  }
})

/**
 * List URLs by domain ID
 * GET /api/urls/domain/:id
 */
urlsRouter.get("/domain/:id", async (req: Request, res: Response) => {
  try {
    const domainId = parseInt(req.params.id)
    if (isNaN(domainId)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }
    
    const urls = await urlService.listURLsByDomainId(domainId)
    return res.json({ success: true, data: urls })
  } catch (error) {
    console.error("Error listing URLs by domain:", error)
    return res.status(500).json({ success: false, error: "Failed to list URLs by domain" })
  }
})

/**
 * Get URL by ID
 * GET /api/urls/:id
 */
urlsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid URL ID" })
    }
    
    const url = await urlService.getURLById(id)
    if (!url) {
      return res.status(404).json({ success: false, error: "URL not found" })
    }
    
    return res.json({ success: true, data: url })
  } catch (error) {
    console.error("Error getting URL:", error)
    return res.status(500).json({ success: false, error: "Failed to get URL" })
  }
})

/**
 * Create a new URL
 * POST /api/urls
 */
urlsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const { url, domain_id, priority, depth } = req.body
    
    if (!url) {
      return res.status(400).json({ success: false, error: "URL is required" })
    }
    
    if (!domain_id) {
      return res.status(400).json({ success: false, error: "Domain ID is required" })
    }
    
    const domainId = parseInt(domain_id)
    if (isNaN(domainId)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }
    
    const newURL = await urlService.createURL({
      url,
      domain_id: domainId,
      priority: priority || "medium",
      depth: depth || 3
    })
    
    return res.status(201).json({ success: true, data: newURL })
  } catch (error: any) {
    console.error("Error creating URL:", error)
    
    // Handle duplicate URL error
    if (error.message && error.message.includes("already exists")) {
      return res.status(409).json({ success: false, error: error.message })
    }
    
    return res.status(500).json({ success: false, error: "Failed to create URL" })
  }
})

/**
 * Update a URL
 * PUT /api/urls/:id
 */
urlsRouter.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid URL ID" })
    }
    
    const { url, priority, depth } = req.body
    
    const updatedURL = await urlService.updateURL({
      id,
      url,
      priority,
      depth
    })
    
    if (!updatedURL) {
      return res.status(404).json({ success: false, error: "URL not found" })
    }
    
    return res.json({ success: true, data: updatedURL })
  } catch (error) {
    console.error("Error updating URL:", error)
    return res.status(500).json({ success: false, error: "Failed to update URL" })
  }
})

/**
 * Delete a URL
 * DELETE /api/urls/:id
 */
urlsRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid URL ID" })
    }
    
    const deleted = await urlService.deleteURL(id)
    if (!deleted) {
      return res.status(404).json({ success: false, error: "URL not found" })
    }
    
    return res.json({ success: true, message: "URL deleted successfully" })
  } catch (error) {
    console.error("Error deleting URL:", error)
    return res.status(500).json({ success: false, error: "Failed to delete URL" })
  }
})

/**
 * Update URL status
 * PUT /api/urls/:id/status
 */
urlsRouter.put("/:id/status", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid URL ID" })
    }
    
    const { status, pageCount } = req.body
    
    if (!status || !["pending", "crawling", "indexed", "failed"].includes(status)) {
      return res.status(400).json({ success: false, error: "Invalid status" })
    }
    
    const updated = await urlService.updateURLStatus(id, status, pageCount)
    if (!updated) {
      return res.status(404).json({ success: false, error: "URL not found" })
    }
    
    return res.json({ success: true, message: "URL status updated successfully" })
  } catch (error) {
    console.error("Error updating URL status:", error)
    return res.status(500).json({ success: false, error: "Failed to update URL status" })
  }
})