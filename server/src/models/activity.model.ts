export interface DBActivity {
  id: number
  action: string
  entity_type: string
  entity_id: number | null
  entity_name: string | null
  status: string
  user_id: number | null
  tenant_id: number | null
  domain_id: number | null
  created_at: Date
}

export interface ActivityDTO {
  id: string
  action: string
  entityType: string
  entityId: string | null
  entityName: string | null
  status: 'success' | 'pending' | 'error'
  userId: string | null
  userName: string | null
  tenantId: string | null
  tenantName: string | null
  domainId: string | null
  domainUrl: string | null
  createdAt: string
  timeAgo: string
}

export interface CreateActivityInput {
  action: string
  entityType: string
  entityId?: number
  entityName?: string
  status: 'success' | 'pending' | 'error'
  userId?: number
  tenantId?: number
  domainId?: number
}
