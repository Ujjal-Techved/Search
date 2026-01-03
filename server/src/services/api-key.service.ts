import { query } from "../db/pool"
import type { DBApiKey, ApiKeyDTO, CreateApiKeyInput } from "../models/api-key.model"
import crypto from "crypto"

export async function listApiKeys(): Promise<ApiKeyDTO[]> {
  const { rows } = await query<DBApiKey & { domain_url: string | null }>(
    `SELECT a.*, d.url as domain_url 
     FROM api_keys a
     LEFT JOIN domains d ON a.domain_id = d.id
     ORDER BY a.created_at DESC`
  )
  return rows.map(row => mapApiKeyToDTO(row, row.domain_url || ""))
}

export async function getApiKeyById(id: number): Promise<ApiKeyDTO | null> {
  const { rows } = await query<DBApiKey & { domain_url: string | null }>(
    `SELECT a.*, d.url as domain_url 
     FROM api_keys a
     LEFT JOIN domains d ON a.domain_id = d.id
     WHERE a.id = $1`,
    [id]
  )
  return rows[0] ? mapApiKeyToDTO(rows[0], rows[0].domain_url || "", true) : null
}

export async function getApiKeysByDomainId(domainId: number): Promise<ApiKeyDTO[]> {
  const { rows } = await query<DBApiKey & { domain_url: string }>(
    `SELECT a.*, d.url as domain_url 
     FROM api_keys a
     JOIN domains d ON a.domain_id = d.id
     WHERE a.domain_id = $1
     ORDER BY a.created_at DESC`,
    [domainId]
  )
  return rows.map(row => mapApiKeyToDTO(row, row.domain_url))
}

export async function createApiKey(input: CreateApiKeyInput): Promise<ApiKeyDTO | null> {
  // Generate a random API key
  const key = generateApiKey()
  const masked = maskApiKey(key)

  // Check if domain exists if domainId is provided
  if (input.domainId !== null) {
    const { rows } = await query("SELECT url FROM domains WHERE id = $1", [input.domainId])
    if (rows.length === 0) {
      return null
    }
  }

  const { rows } = await query<DBApiKey & { domain_url: string | null }>(
    `WITH inserted_key AS (
       INSERT INTO api_keys (name, key, masked, domain_id, scope)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *
     )
     SELECT k.*, d.url as domain_url 
     FROM inserted_key k
     LEFT JOIN domains d ON k.domain_id = d.id`,
    [input.name, key, masked, input.domainId, input.scope]
  )

  return rows[0] ? mapApiKeyToDTO(rows[0], rows[0].domain_url || "", true) : null
}

export async function deleteApiKey(id: number): Promise<void> {
  await query("DELETE FROM api_keys WHERE id = $1", [id])
}

export async function revokeApiKey(id: number): Promise<ApiKeyDTO | null> {
  const { rows } = await query<DBApiKey & { domain_url: string | null }>(
    `WITH updated_key AS (
       UPDATE api_keys
       SET status = 'revoked'
       WHERE id = $1
       RETURNING *
     )
     SELECT k.*, d.url as domain_url 
     FROM updated_key k
     LEFT JOIN domains d ON k.domain_id = d.id`,
    [id]
  )
  return rows[0] ? mapApiKeyToDTO(rows[0], rows[0].domain_url || "") : null
}

export async function recordApiKeyUsage(id: number): Promise<void> {
  await query(
    "UPDATE api_keys SET last_used = NOW() WHERE id = $1",
    [id]
  )
}

function generateApiKey(): string {
  return `ms_${crypto.randomBytes(24).toString('hex')}`
}

function maskApiKey(key: string): string {
  const prefix = key.substring(0, 5)
  const suffix = key.substring(key.length - 4)
  return `${prefix}...${suffix}`
}

function mapApiKeyToDTO(apiKey: DBApiKey, domainUrl: string, includeFullKey = false): ApiKeyDTO {
  return {
    id: apiKey.id.toString(),
    name: apiKey.name,
    key: includeFullKey ? apiKey.key : "",
    masked: apiKey.masked,
    domain: domainUrl,
    scope: apiKey.scope,
    createdAt: apiKey.created_at.toISOString(),
    lastUsed: apiKey.last_used ? apiKey.last_used.toISOString() : "Never",
    status: apiKey.status
  }
}
