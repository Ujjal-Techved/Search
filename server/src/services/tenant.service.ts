import { query } from "../db/pool"
import type { DBTenant, TenantDTO, CreateTenantInput } from "../models/tenant.model"

export async function listTenants(): Promise<TenantDTO[]> {
  const { rows } = await query<DBTenant>("SELECT * FROM tenants ORDER BY created_at DESC")
  return rows.map(mapTenantToDTO)
}

export async function getTenantById(id: number): Promise<TenantDTO | null> {
  const { rows } = await query<DBTenant>("SELECT * FROM tenants WHERE id = $1", [id])
  return rows[0] ? mapTenantToDTO(rows[0]) : null
}

export async function getTenantByName(name: string): Promise<TenantDTO | null> {
  const { rows } = await query<DBTenant>("SELECT * FROM tenants WHERE name = $1", [name])
  return rows[0] ? mapTenantToDTO(rows[0]) : null
}

export async function createTenant(input: CreateTenantInput): Promise<TenantDTO> {
  const { rows } = await query<DBTenant>(
    "INSERT INTO tenants (name, email) VALUES ($1, $2) RETURNING *",
    [input.name, input.email]
  )
  return mapTenantToDTO(rows[0])
}

export async function deleteTenant(id: number): Promise<void> {
  await query("DELETE FROM tenants WHERE id = $1", [id])
}

export async function updateTenantStatus(id: number, status: "active" | "suspended"): Promise<TenantDTO> {
  const { rows } = await query<DBTenant>(
    "UPDATE tenants SET status = $1 WHERE id = $2 RETURNING *",
    [status, id]
  )
  return mapTenantToDTO(rows[0])
}

export async function incrementDomainCount(id: number): Promise<void> {
  await query("UPDATE tenants SET domain_count = domain_count + 1 WHERE id = $1", [id])
}

export async function decrementDomainCount(id: number): Promise<void> {
  await query("UPDATE tenants SET domain_count = GREATEST(domain_count - 1, 0) WHERE id = $1", [id])
}

export async function updateDocumentsIndexed(id: number, count: number): Promise<void> {
  await query("UPDATE tenants SET documents_indexed = $1 WHERE id = $2", [count, id])
}

function mapTenantToDTO(tenant: DBTenant): TenantDTO {
  return {
    id: tenant.id.toString(),
    name: tenant.name,
    email: tenant.email,
    domainCount: tenant.domain_count,
    documentsIndexed: tenant.documents_indexed,
    createdAt: tenant.created_at.toISOString(),
    status: tenant.status
  }
}
