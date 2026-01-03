export interface DBDomain {
  id: number
  url: string
  tenant_id: number
  status: "crawling" | "indexed" | "pending" | "error"
  pages_indexed: number
  last_crawl: Date | null
  next_crawl: Date | null
  created_at: Date
}

export interface DomainDTO {
  id: string
  url: string
  tenant: string
  status: "crawling" | "indexed" | "pending" | "error"
  pagesIndexed: number
  lastCrawl: string
  nextCrawl: string
}

export interface CreateDomainInput {
  url: string
  tenantId: number
}
