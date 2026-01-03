import { query } from '../db/pool'
import type { DBActivity, ActivityDTO, CreateActivityInput } from '../models/activity.model'
import { formatDistanceToNow } from 'date-fns'

/**
 * Format a timestamp to a human-readable "time ago" string
 */
function formatTimeAgo(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true })
}

/**
 * Map a DB activity to a DTO
 */
async function mapActivityToDTO(activity: DBActivity): Promise<ActivityDTO> {
  // Get additional information for related entities
  let userName: string | null = null
  let tenantName: string | null = null
  let domainUrl: string | null = null

  // Get user name if user_id is present
  if (activity.user_id) {
    const userResult = await query<{ name: string }>('SELECT name FROM users WHERE id = $1', [activity.user_id])
    if (userResult.rows.length > 0) {
      userName = userResult.rows[0].name
    }
  }

  // Get tenant name if tenant_id is present
  if (activity.tenant_id) {
    const tenantResult = await query<{ name: string }>('SELECT name FROM tenants WHERE id = $1', [activity.tenant_id])
    if (tenantResult.rows.length > 0) {
      tenantName = tenantResult.rows[0].name
    }
  }

  // Get domain URL if domain_id is present
  if (activity.domain_id) {
    const domainResult = await query<{ url: string }>('SELECT url FROM domains WHERE id = $1', [activity.domain_id])
    if (domainResult.rows.length > 0) {
      domainUrl = domainResult.rows[0].url
    }
  }

  return {
    id: activity.id.toString(),
    action: activity.action,
    entityType: activity.entity_type,
    entityId: activity.entity_id ? activity.entity_id.toString() : null,
    entityName: activity.entity_name,
    status: activity.status as 'success' | 'pending' | 'error',
    userId: activity.user_id ? activity.user_id.toString() : null,
    userName,
    tenantId: activity.tenant_id ? activity.tenant_id.toString() : null,
    tenantName,
    domainId: activity.domain_id ? activity.domain_id.toString() : null,
    domainUrl,
    createdAt: activity.created_at.toISOString(),
    timeAgo: formatTimeAgo(activity.created_at)
  }
}

/**
 * List recent activities
 */
export async function listRecentActivities(limit = 10): Promise<ActivityDTO[]> {
  const { rows } = await query<DBActivity>(`
    SELECT * FROM activities
    ORDER BY created_at DESC
    LIMIT $1
  `, [limit])

  const activities: ActivityDTO[] = []
  for (const row of rows) {
    activities.push(await mapActivityToDTO(row))
  }

  return activities
}

/**
 * List activities by entity type
 */
export async function listActivitiesByEntityType(entityType: string, limit = 10): Promise<ActivityDTO[]> {
  const { rows } = await query<DBActivity>(`
    SELECT * FROM activities
    WHERE entity_type = $1
    ORDER BY created_at DESC
    LIMIT $2
  `, [entityType, limit])

  const activities: ActivityDTO[] = []
  for (const row of rows) {
    activities.push(await mapActivityToDTO(row))
  }

  return activities
}

/**
 * List activities by domain ID
 */
export async function listActivitiesByDomainId(domainId: number, limit = 10): Promise<ActivityDTO[]> {
  const { rows } = await query<DBActivity>(`
    SELECT * FROM activities
    WHERE domain_id = $1
    ORDER BY created_at DESC
    LIMIT $2
  `, [domainId, limit])

  const activities: ActivityDTO[] = []
  for (const row of rows) {
    activities.push(await mapActivityToDTO(row))
  }

  return activities
}

/**
 * List activities by tenant ID
 */
export async function listActivitiesByTenantId(tenantId: number, limit = 10): Promise<ActivityDTO[]> {
  const { rows } = await query<DBActivity>(`
    SELECT * FROM activities
    WHERE tenant_id = $1
    ORDER BY created_at DESC
    LIMIT $2
  `, [tenantId, limit])

  const activities: ActivityDTO[] = []
  for (const row of rows) {
    activities.push(await mapActivityToDTO(row))
  }

  return activities
}

/**
 * Create a new activity
 */
export async function createActivity(input: CreateActivityInput): Promise<ActivityDTO> {
  const { rows } = await query<DBActivity>(`
    INSERT INTO activities (
      action, entity_type, entity_id, entity_name, status, user_id, tenant_id, domain_id
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8
    ) RETURNING *
  `, [
    input.action,
    input.entityType,
    input.entityId || null,
    input.entityName || null,
    input.status,
    input.userId || null,
    input.tenantId || null,
    input.domainId || null
  ])

  return await mapActivityToDTO(rows[0])
}

/**
 * Add sample activities for testing
 */
export async function addSampleActivities(): Promise<void> {
  // Get some real IDs from the database if possible
  const domainResult = await query<{ id: number, url: string }>('SELECT id, url FROM domains LIMIT 3')
  const tenantResult = await query<{ id: number, name: string }>('SELECT id, name FROM tenants LIMIT 2')
  const userResult = await query<{ id: number }>('SELECT id FROM users LIMIT 1')

  const domains = domainResult.rows
  const tenants = tenantResult.rows
  const userId = userResult.rows.length > 0 ? userResult.rows[0].id : null

  const sampleActivities = [
    {
      action: 'Crawl completed',
      entityType: 'domain',
      entityId: domains.length > 0 ? domains[0].id : null,
      entityName: domains.length > 0 ? domains[0].url : 'example.com',
      status: 'success',
      userId,
      tenantId: tenants.length > 0 ? tenants[0].id : null,
      domainId: domains.length > 0 ? domains[0].id : null
    },
    {
      action: 'New tenant created',
      entityType: 'tenant',
      entityId: tenants.length > 1 ? tenants[1].id : null,
      entityName: tenants.length > 1 ? tenants[1].name : 'TechCorp Inc',
      status: 'success',
      userId,
      tenantId: tenants.length > 1 ? tenants[1].id : null,
      domainId: null
    },
    {
      action: 'Domain reindex started',
      entityType: 'domain',
      entityId: domains.length > 1 ? domains[1].id : null,
      entityName: domains.length > 1 ? domains[1].url : 'docs.company.io',
      status: 'pending',
      userId,
      tenantId: tenants.length > 0 ? tenants[0].id : null,
      domainId: domains.length > 1 ? domains[1].id : null
    },
    {
      action: 'API key created',
      entityType: 'api_key',
      entityId: null,
      entityName: 'Search API Key',
      status: 'success',
      userId,
      tenantId: tenants.length > 0 ? tenants[0].id : null,
      domainId: domains.length > 0 ? domains[0].id : null
    },
    {
      action: 'User login',
      entityType: 'user',
      entityId: userId,
      entityName: 'Admin',
      status: 'success',
      userId,
      tenantId: null,
      domainId: null
    },
    {
      action: 'Full platform backup',
      entityType: 'system',
      entityId: null,
      entityName: null,
      status: 'success',
      userId,
      tenantId: null,
      domainId: null
    },
    {
      action: 'New domain added',
      entityType: 'domain',
      entityId: domains.length > 2 ? domains[2].id : null,
      entityName: domains.length > 2 ? domains[2].url : 'blog.example.com',
      status: 'success',
      userId,
      tenantId: tenants.length > 0 ? tenants[0].id : null,
      domainId: domains.length > 2 ? domains[2].id : null
    }
  ]

  // Insert sample activities with different timestamps
  for (let i = 0; i < sampleActivities.length; i++) {
    const activity = sampleActivities[i]
    const hoursAgo = i * 2 + 1 // 1, 3, 5, 7, 9, 11, 13 hours ago
    
    await query(`
      INSERT INTO activities (
        action, entity_type, entity_id, entity_name, status, user_id, tenant_id, domain_id, created_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, NOW() - INTERVAL '${hoursAgo} hours'
      )
    `, [
      activity.action,
      activity.entityType,
      activity.entityId,
      activity.entityName,
      activity.status,
      activity.userId,
      activity.tenantId,
      activity.domainId
    ])
  }
}
