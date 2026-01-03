export interface DBTenant {
  id: number
  name: string
  email: string
  domain_count: number
  documents_indexed: number
  created_at: Date
  status: "active" | "suspended"
}

export interface TenantDTO {
  id: string
  name: string
  email: string
  domainCount: number
  documentsIndexed: number
  createdAt: string
  status: "active" | "suspended"
}

export interface CreateTenantInput {
  name: string
  email: string
}
