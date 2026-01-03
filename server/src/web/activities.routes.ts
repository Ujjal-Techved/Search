import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import * as activityService from "../services/activity.service"

export const activitiesRouter = Router()

// Apply auth middleware to all activity routes
activitiesRouter.use(requireAuth)

/**
 * List recent activities
 * GET /api/activities
 */
activitiesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10
    const activities = await activityService.listRecentActivities(limit)
    return res.json({ success: true, data: activities })
  } catch (error) {
    console.error("Error listing activities:", error)
    return res.status(500).json({ success: false, error: "Failed to list activities" })
  }
})

/**
 * List activities by entity type
 * GET /api/activities/entity-type/:type
 */
activitiesRouter.get("/entity-type/:type", async (req: Request, res: Response) => {
  try {
    const entityType = req.params.type
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10
    const activities = await activityService.listActivitiesByEntityType(entityType, limit)
    return res.json({ success: true, data: activities })
  } catch (error) {
    console.error("Error listing activities by entity type:", error)
    return res.status(500).json({ success: false, error: "Failed to list activities by entity type" })
  }
})

/**
 * List activities by domain ID
 * GET /api/activities/domain/:id
 */
activitiesRouter.get("/domain/:id", async (req: Request, res: Response) => {
  try {
    const domainId = parseInt(req.params.id)
    if (isNaN(domainId)) {
      return res.status(400).json({ success: false, error: "Invalid domain ID" })
    }
    
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10
    const activities = await activityService.listActivitiesByDomainId(domainId, limit)
    return res.json({ success: true, data: activities })
  } catch (error) {
    console.error("Error listing activities by domain:", error)
    return res.status(500).json({ success: false, error: "Failed to list activities by domain" })
  }
})

/**
 * List activities by tenant ID
 * GET /api/activities/tenant/:id
 */
activitiesRouter.get("/tenant/:id", async (req: Request, res: Response) => {
  try {
    const tenantId = parseInt(req.params.id)
    if (isNaN(tenantId)) {
      return res.status(400).json({ success: false, error: "Invalid tenant ID" })
    }
    
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10
    const activities = await activityService.listActivitiesByTenantId(tenantId, limit)
    return res.json({ success: true, data: activities })
  } catch (error) {
    console.error("Error listing activities by tenant:", error)
    return res.status(500).json({ success: false, error: "Failed to list activities by tenant" })
  }
})

/**
 * Create a new activity
 * POST /api/activities
 */
activitiesRouter.post("/", async (req: Request, res: Response) => {
  try {
    const { action, entityType, entityId, entityName, status, userId, tenantId, domainId } = req.body
    
    if (!action || !entityType || !status) {
      return res.status(400).json({ 
        success: false, 
        error: "Action, entityType, and status are required" 
      })
    }
    
    const activity = await activityService.createActivity({
      action,
      entityType,
      entityId,
      entityName,
      status,
      userId,
      tenantId,
      domainId
    })
    
    return res.status(201).json({ success: true, data: activity })
  } catch (error) {
    console.error("Error creating activity:", error)
    return res.status(500).json({ success: false, error: "Failed to create activity" })
  }
})

/**
 * Add sample activities (for development only)
 * POST /api/activities/sample
 */
activitiesRouter.post("/sample", async (_req: Request, res: Response) => {
  try {
    await activityService.addSampleActivities()
    return res.json({ success: true, message: "Sample activities added successfully" })
  } catch (error) {
    console.error("Error adding sample activities:", error)
    return res.status(500).json({ success: false, error: "Failed to add sample activities" })
  }
})
