// Data models and interfaces for the admin portal

export interface DashboardStats {
  totalTenants: number
  activeDomains: number
  documentsIndexed: number
  averageSearchTime: number
  crawlsInProgress: number
  errorRate: number
}

export interface Tenant {
  id: string
  name: string
  email: string
  domainCount: number
  documentsIndexed: number
  createdAt: string
  status: "active" | "suspended"
}

export interface Domain {
  id: string
  url: string
  tenant: string
  status: "crawling" | "indexed" | "pending" | "error"
  pagesIndexed: number
  lastCrawl: string
  nextCrawl: string
}

export interface CrawlJob {
  id: string
  name: string
  domain: string
  schedule: string
  status: "running" | "paused" | "scheduled"
  progress: number
  pagesProcessed: number
  totalPages: number
  startTime: string
}

export interface AnalyticsData {
  totalSearches: number
  averageResponseTime: number
  uniqueUsers: number
  topSearches: Array<{ query: string; count: number }>
  searchTrend: Array<{ date: string; searches: number }>
}

export interface ActivityLog {
  time: string
  action: string
  status: "success" | "pending" | "error"
}

export interface SystemHealth {
  label: string
  status: "Healthy" | "Degraded" | "Down"
  percentage: number
}

export interface CreateTenantInput {
  name: string
  email: string
}

export interface CreateDomainInput {
  url: string
  tenant: string
}

export interface UpdateCrawlJobInput {
  id: string
  action: "pause" | "resume" | "restart"
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface DomainAnalyticsData {
  domain: string
  totalSearches: number
  avgResponseTime: number
  successRate: number
  uniqueUsers: number
  topQueries: Array<{ query: string; count: number }>
  searchTrend: Array<{ date: string; searches: number }>
  crawlMetrics: {
    pagesIndexed: number
    lastCrawlTime: number
    crawlFrequency: string
    errorRate: number
  }
}

export interface CrawlURL {
  id: string
  url: string
  domain: string
  status: "pending" | "crawling" | "indexed" | "failed"
  lastIndexed: string
  priority: "high" | "medium" | "low"
  depth: number
  pageCount: number
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: "admin" | "editor" | "viewer"
  level: "admin" | "domain" // admin = system-wide, domain = domain-specific
  assignedDomain?: string // only for domain-level users
  status: "active" | "inactive"
  lastLogin: string
  createdAt: string
}

export interface APIKey {
  id: string
  name: string
  key: string
  masked: string
  domain: string // API keys are now domain-specific
  scope: string[]
  createdAt: string
  lastUsed: string
  status: "active" | "revoked"
}
