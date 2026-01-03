import { query } from "../db/pool"
import type { DBDomain, DomainDTO, CreateDomainInput } from "../models/domain.model"
import { getTenantById, incrementDomainCount, decrementDomainCount } from "./tenant.service"

export async function listDomains(): Promise<DomainDTO[]> {
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `SELECT d.*, t.name as tenant_name 
     FROM domains d
     JOIN tenants t ON d.tenant_id = t.id
     ORDER BY d.created_at DESC`
  )
  return rows.map(row => mapDomainToDTO(row, row.tenant_name))
}

export async function getDomainById(id: number): Promise<DomainDTO | null> {
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `SELECT d.*, t.name as tenant_name 
     FROM domains d
     JOIN tenants t ON d.tenant_id = t.id
     WHERE d.id = $1`,
    [id]
  )
  return rows[0] ? mapDomainToDTO(rows[0], rows[0].tenant_name) : null
}

export async function getDomainsByTenantId(tenantId: number): Promise<DomainDTO[]> {
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `SELECT d.*, t.name as tenant_name 
     FROM domains d
     JOIN tenants t ON d.tenant_id = t.id
     WHERE d.tenant_id = $1
     ORDER BY d.created_at DESC`,
    [tenantId]
  )
  return rows.map(row => mapDomainToDTO(row, row.tenant_name))
}

export async function createDomain(input: CreateDomainInput): Promise<DomainDTO | null> {
  // Check if tenant exists
  const tenant = await getTenantById(input.tenantId)
  if (!tenant) {
    return null
  }

  const { rows } = await query<DBDomain>(
    `INSERT INTO domains (url, tenant_id, status, pages_indexed, last_crawl, next_crawl)
     VALUES ($1, $2, 'pending', 0, NULL, $3)
     RETURNING *`,
    [
      input.url,
      input.tenantId,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next crawl in 7 days
    ]
  )

  // Increment domain count for tenant
  await incrementDomainCount(input.tenantId)

  return mapDomainToDTO(rows[0], tenant.name)
}

export async function deleteDomain(id: number): Promise<void> {
  // Get domain to find tenant_id
  const { rows } = await query<DBDomain>("SELECT * FROM domains WHERE id = $1", [id])
  if (rows.length > 0) {
    const tenantId = rows[0].tenant_id
    
    // Delete domain
    await query("DELETE FROM domains WHERE id = $1", [id])
    
    // Decrement domain count for tenant
    await decrementDomainCount(tenantId)
  }
}

export async function updateDomainStatus(
  id: number,
  status: "crawling" | "indexed" | "pending" | "error"
): Promise<DomainDTO | null> {
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `UPDATE domains d
     SET status = $1
     FROM tenants t
     WHERE d.id = $2 AND d.tenant_id = t.id
     RETURNING d.*, t.name as tenant_name`,
    [status, id]
  )
  return rows[0] ? mapDomainToDTO(rows[0], rows[0].tenant_name) : null
}

export async function triggerCrawl(id: number): Promise<DomainDTO | null> {
  const now = new Date()
  const nextCrawl = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days later
  
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `UPDATE domains d
     SET status = 'crawling', last_crawl = $1, next_crawl = $2
     FROM tenants t
     WHERE d.id = $3 AND d.tenant_id = t.id
     RETURNING d.*, t.name as tenant_name`,
    [now, nextCrawl, id]
  )
  return rows[0] ? mapDomainToDTO(rows[0], rows[0].tenant_name) : null
}

/**
 * Update domain crawl information
 */
export async function updateDomainCrawlInfo(
  id: number,
  pagesIndexed?: number,
  lastCrawl?: Date,
  nextCrawl?: Date
): Promise<DomainDTO | null> {
  // Build the SET clause dynamically based on provided parameters
  const updates: string[] = []
  const values: any[] = []
  let paramIndex = 1
  
  if (pagesIndexed !== undefined) {
    updates.push(`pages_indexed = $${paramIndex}`)
    values.push(pagesIndexed)
    paramIndex++
  }
  
  if (lastCrawl !== undefined) {
    updates.push(`last_crawl = $${paramIndex}`)
    values.push(lastCrawl)
    paramIndex++
  }
  
  if (nextCrawl !== undefined) {
    updates.push(`next_crawl = $${paramIndex}`)
    values.push(nextCrawl)
    paramIndex++
  }
  
  // If no updates, return null
  if (updates.length === 0) {
    return null
  }
  
  // Add domain ID to values
  values.push(id)
  
  const { rows } = await query<DBDomain & { tenant_name: string }>(
    `UPDATE domains d
     SET ${updates.join(', ')}
     FROM tenants t
     WHERE d.id = $${paramIndex} AND d.tenant_id = t.id
     RETURNING d.*, t.name as tenant_name`,
    values
  )
  
  return rows[0] ? mapDomainToDTO(rows[0], rows[0].tenant_name) : null
}

function mapDomainToDTO(domain: DBDomain, tenantName: string): DomainDTO {
  return {
    id: domain.id.toString(),
    url: domain.url,
    tenant: tenantName,
    status: domain.status,
    pagesIndexed: domain.pages_indexed,
    lastCrawl: domain.last_crawl ? domain.last_crawl.toISOString() : "Never",
    nextCrawl: domain.next_crawl ? domain.next_crawl.toISOString() : "Not scheduled"
  }
}
