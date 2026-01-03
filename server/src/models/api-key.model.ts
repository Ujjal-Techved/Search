export interface DBApiKey {
  id: number
  name: string
  key: string
  masked: string
  domain_id: number | null
  scope: string[]
  created_at: Date
  last_used: Date | null
  status: "active" | "revoked"
}

export interface ApiKeyDTO {
  id: string
  name: string
  key: string
  masked: string
  domain: string
  scope: string[]
  createdAt: string
  lastUsed: string
  status: "active" | "revoked"
}

export interface CreateApiKeyInput {
  name: string
  domainId: number | null
  scope: string[]
}
