import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import { search, getIndexStats } from "../services/meilisearch.service"
import { env } from "../config/env"

export const searchRouter = Router()

// Apply auth middleware to all search routes
searchRouter.use(requireAuth)

/**
 * Search the index
 * GET /api/search?q=query&domain=domainId&limit=20&offset=0
 */
searchRouter.get("/", async (req: Request, res: Response) => {
  try {
    const { q, domain, limit, offset } = req.query
    
    if (!q || typeof q !== "string") {
      return res.status(400).json({ success: false, error: "Query parameter 'q' is required" })
    }
    
    // Build filter based on domain if provided
    let filter: string | undefined
    if (domain && typeof domain === "string") {
      filter = `domain_id = ${domain}`
    }
    
    // Parse limit and offset
    const parsedLimit = limit ? parseInt(limit as string) : 20
    const parsedOffset = offset ? parseInt(offset as string) : 0
    
    // Get index name from environment
    const indexName = env.MEILISEARCH_INDEX_NAME
    
    // Perform search
    const searchResults = await search(indexName, q, {
      filter,
      limit: parsedLimit,
      offset: parsedOffset
    })
    
    return res.json({
      success: true,
      data: searchResults
    })
  } catch (error) {
    console.error("Error searching:", error)
    return res.status(500).json({ success: false, error: "Failed to search" })
  }
})

/**
 * Get search stats
 * GET /api/search/stats
 */
searchRouter.get("/stats", async (_req: Request, res: Response) => {
  try {
    // Get index name from environment
    const indexName = env.MEILISEARCH_INDEX_NAME
    
    // Get index stats
    const stats = await getIndexStats(indexName)
    
    return res.json({
      success: true,
      data: stats
    })
  } catch (error) {
    console.error("Error getting search stats:", error)
    return res.status(500).json({ success: false, error: "Failed to get search stats" })
  }
})
