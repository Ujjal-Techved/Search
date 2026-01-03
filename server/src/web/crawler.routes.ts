import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
// Import the new Playwright-based crawler
import { crawlDomain } from "../services/playwright-crawler.service"
import { getDomainById } from "../services/domain.service"

export const crawlerRouter = Router()

// Apply auth middleware to all crawler routes
crawlerRouter.use(requireAuth)

/**
 * Trigger a crawl for a specific domain
 * POST /api/crawler/domains/:id
 */
crawlerRouter.post("/domains/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    // Get domain details
    const domain = await getDomainById(id)
    if (!domain) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    // Start crawling in the background
    // We don't await this to avoid blocking the response
    crawlDomain(id, domain.url)
      .catch(error => console.error(`Error in background crawl for domain ${id}:`, error))

    return res.json({ 
      success: true, 
      message: `Crawling started for domain ${domain.url}`,
      data: { domain }
    })
  } catch (error) {
    console.error("Error triggering crawl:", error)
    return res.status(500).json({ success: false, error: "Failed to trigger crawl" })
  }
})

/**
 * Get crawl status for a specific domain
 * GET /api/crawler/domains/:id/status
 */
crawlerRouter.get("/domains/:id/status", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }

    // Get domain details which include crawl status
    const domain = await getDomainById(id)
    if (!domain) {
      return res.status(404).json({ success: false, error: "Domain not found" })
    }

    return res.json({ 
      success: true, 
      data: {
        id: domain.id,
        url: domain.url,
        status: domain.status,
        pagesIndexed: domain.pagesIndexed,
        lastCrawl: domain.lastCrawl,
        nextCrawl: domain.nextCrawl
      }
    })
  } catch (error) {
    console.error("Error getting crawl status:", error)
    return res.status(500).json({ success: false, error: "Failed to get crawl status" })
  }
})
