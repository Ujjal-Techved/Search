import { Router, type Request, type Response } from "express"
import { requireAuth } from "../middleware/auth"
import { 
  listTenants, 
  getTenantById, 
  createTenant, 
  deleteTenant, 
  updateTenantStatus 
} from "../services/tenant.service"

export const tenantsRouter = Router()

// Apply auth middleware to all tenant routes
tenantsRouter.use(requireAuth)

// List all tenants
tenantsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const tenants = await listTenants()
    return res.json({ success: true, data: tenants })
  } catch (error) {
    console.error("Error listing tenants:", error)
    return res.status(500).json({ success: false, error: "Failed to list tenants" })
  }
})

// Get tenant by ID
tenantsRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid tenant ID" })
    }

    const tenant = await getTenantById(id)
    if (!tenant) {
      return res.status(404).json({ success: false, error: "Tenant not found" })
    }

    return res.json({ success: true, data: tenant })
  } catch (error) {
    console.error("Error getting tenant:", error)
    return res.status(500).json({ success: false, error: "Failed to get tenant" })
  }
})

// Create new tenant
tenantsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body || {}
    if (!name || !email) {
      return res.status(400).json({ success: false, error: "Name and email are required" })
    }

    const tenant = await createTenant({ name, email })
    return res.status(201).json({ success: true, data: tenant })
  } catch (error) {
    console.error("Error creating tenant:", error)
    return res.status(500).json({ success: false, error: "Failed to create tenant" })
  }
})

// Delete tenant
tenantsRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid tenant ID" })
    }

    // Check if tenant exists
    const tenant = await getTenantById(id)
    if (!tenant) {
      return res.status(404).json({ success: false, error: "Tenant not found" })
    }

    await deleteTenant(id)
    return res.json({ success: true, message: "Tenant deleted successfully" })
  } catch (error) {
    console.error("Error deleting tenant:", error)
    return res.status(500).json({ success: false, error: "Failed to delete tenant" })
  }
})

// Update tenant status
tenantsRouter.patch("/:id/status", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Invalid tenant ID" })
    }

    const { status } = req.body || {}
    if (!status || !["active", "suspended"].includes(status)) {
      return res.status(400).json({ success: false, error: "Valid status (active or suspended) is required" })
    }

    const tenant = await updateTenantStatus(id, status)
    return res.json({ success: true, data: tenant })
  } catch (error) {
    console.error("Error updating tenant status:", error)
    return res.status(500).json({ success: false, error: "Failed to update tenant status" })
  }
})
