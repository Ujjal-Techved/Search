import { query } from '../db/pool'

export interface URL {
  id: number
  url: string
  domain_id: number
  status: 'pending' | 'crawling' | 'indexed' | 'failed'
  last_indexed: Date | null
  priority: 'high' | 'medium' | 'low'
  depth: number
  page_count: number
  created_at: Date
  updated_at: Date
}

export interface URLDto {
  id: string
  url: string
  domain: string
  domain_id: number
  status: 'pending' | 'crawling' | 'indexed' | 'failed'
  lastIndexed: string
  priority: 'high' | 'medium' | 'low'
  depth: number
  pageCount: number
}

export interface CreateURLInput {
  url: string
  domain_id: number
  priority: 'high' | 'medium' | 'low'
  depth: number
}

export interface UpdateURLInput {
  id: number
  url?: string
  priority?: 'high' | 'medium' | 'low'
  depth?: number
}

/**
 * Map a URL entity to a DTO
 */
function mapURLToDTO(url: URL, domainUrl: string): URLDto {
  return {
    id: url.id.toString(),
    url: url.url,
    domain: domainUrl,
    domain_id: url.domain_id,
    status: url.status,
    lastIndexed: url.last_indexed ? url.last_indexed.toISOString() : 'Never',
    priority: url.priority,
    depth: url.depth,
    pageCount: url.page_count
  }
}

/**
 * List all URLs
 */
export async function listURLs(): Promise<URLDto[]> {
  const { rows } = await query<any>(`
    SELECT u.*, d.url as domain_url
    FROM urls u
    JOIN domains d ON u.domain_id = d.id
    ORDER BY u.created_at DESC
  `)
  
  return rows.map((row: any) => mapURLToDTO(
    {
      id: row.id,
      url: row.url,
      domain_id: row.domain_id,
      status: row.status,
      last_indexed: row.last_indexed,
      priority: row.priority,
      depth: row.depth,
      page_count: row.page_count,
      created_at: row.created_at,
      updated_at: row.updated_at
    },
    row.domain_url
  ))
}

/**
 * List URLs by domain ID
 */
export async function listURLsByDomainId(domainId: number): Promise<URLDto[]> {
  const { rows } = await query<any>(`
    SELECT u.*, d.url as domain_url
    FROM urls u
    JOIN domains d ON u.domain_id = d.id
    WHERE u.domain_id = $1
    ORDER BY u.created_at DESC
  `, [domainId])
  
  return rows.map((row: any) => mapURLToDTO(
    {
      id: row.id,
      url: row.url,
      domain_id: row.domain_id,
      status: row.status,
      last_indexed: row.last_indexed,
      priority: row.priority,
      depth: row.depth,
      page_count: row.page_count,
      created_at: row.created_at,
      updated_at: row.updated_at
    },
    row.domain_url
  ))
}

/**
 * Get URL by ID
 */
export async function getURLById(id: number): Promise<URLDto | null> {
  const { rows } = await query<any>(`
    SELECT u.*, d.url as domain_url
    FROM urls u
    JOIN domains d ON u.domain_id = d.id
    WHERE u.id = $1
  `, [id])
  
  if (rows.length === 0) {
    return null
  }
  
  const row = rows[0]
  return mapURLToDTO(
    {
      id: row.id,
      url: row.url,
      domain_id: row.domain_id,
      status: row.status,
      last_indexed: row.last_indexed,
      priority: row.priority,
      depth: row.depth,
      page_count: row.page_count,
      created_at: row.created_at,
      updated_at: row.updated_at
    },
    row.domain_url
  )
}

/**
 * Create a new URL
 */
export async function createURL(input: CreateURLInput): Promise<URLDto> {
  // Check if URL already exists
  const existingResult = await query<any>(`
    SELECT * FROM urls WHERE url = $1
  `, [input.url])
  
  if (existingResult.rows.length > 0) {
    throw new Error(`URL ${input.url} already exists`)
  }
  
  // Get domain URL for the DTO
  const domainResult = await query<any>(`
    SELECT url FROM domains WHERE id = $1
  `, [input.domain_id])
  
  if (domainResult.rows.length === 0) {
    throw new Error(`Domain with ID ${input.domain_id} not found`)
  }
  
  const domainUrl = domainResult.rows[0].url
  
  // Create the URL
  const result = await query<any>(`
    INSERT INTO urls (url, domain_id, priority, depth)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [input.url, input.domain_id, input.priority, input.depth])
  
  const row = result.rows[0]
  return mapURLToDTO(
    {
      id: row.id,
      url: row.url,
      domain_id: row.domain_id,
      status: row.status,
      last_indexed: row.last_indexed,
      priority: row.priority,
      depth: row.depth,
      page_count: row.page_count,
      created_at: row.created_at,
      updated_at: row.updated_at
    },
    domainUrl
  )
}

/**
 * Update a URL
 */
export async function updateURL(input: UpdateURLInput): Promise<URLDto | null> {
  // Build the SET clause dynamically based on provided fields
  const updates: string[] = []
  const values: any[] = []
  let paramCount = 1
  
  if (input.url !== undefined) {
    updates.push(`url = $${paramCount++}`)
    values.push(input.url)
  }
  
  if (input.priority !== undefined) {
    updates.push(`priority = $${paramCount++}`)
    values.push(input.priority)
  }
  
  if (input.depth !== undefined) {
    updates.push(`depth = $${paramCount++}`)
    values.push(input.depth)
  }
  
  updates.push(`updated_at = NOW()`)
  
  // Add the ID as the last parameter
  values.push(input.id)
  
  if (updates.length === 1) {
    // Only updated_at was set, nothing to update
    return getURLById(input.id)
  }
  
  const result = await query<any>(`
    UPDATE urls
    SET ${updates.join(', ')}
    WHERE id = $${paramCount}
    RETURNING *
  `, values)
  
  if (result.rows.length === 0) {
    return null
  }
  
  // Get domain URL for the DTO
  const domainResult = await query<any>(`
    SELECT url FROM domains WHERE id = $1
  `, [result.rows[0].domain_id])
  
  const domainUrl = domainResult.rows[0].url
  
  const row = result.rows[0]
  return mapURLToDTO(
    {
      id: row.id,
      url: row.url,
      domain_id: row.domain_id,
      status: row.status,
      last_indexed: row.last_indexed,
      priority: row.priority,
      depth: row.depth,
      page_count: row.page_count,
      created_at: row.created_at,
      updated_at: row.updated_at
    },
    domainUrl
  )
}

/**
 * Delete a URL
 */
export async function deleteURL(id: number): Promise<boolean> {
  const result = await query<any>(`
    DELETE FROM urls
    WHERE id = $1
    RETURNING id
  `, [id])
  
  return result.rows.length > 0
}

/**
 * Update URL status
 */
export async function updateURLStatus(id: number, status: 'pending' | 'crawling' | 'indexed' | 'failed', pageCount?: number): Promise<boolean> {
  const params: any[] = [status, id]
  let queryString = `
    UPDATE urls
    SET status = $1, updated_at = NOW()
  `
  
  if (status === 'indexed') {
    queryString += `, last_indexed = NOW()`
  }
  
  if (pageCount !== undefined) {
    queryString += `, page_count = $3`
    params.splice(2, 0, pageCount)
  }
  
  queryString += ` WHERE id = $2`
  
  const result = await query<any>(queryString, params)
  return result.rows.length > 0
}
