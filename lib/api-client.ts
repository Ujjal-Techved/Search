// API client utility functions for dummy API calls
// Replace these with real API endpoints

import type {
  DashboardStats,
  Tenant,
  Domain,
  CrawlJob,
  AnalyticsData,
  CreateTenantInput,
  CreateDomainInput,
  UpdateCrawlJobInput,
  ApiResponse,
  DomainAnalyticsData,
  CrawlURL,
  AdminUser,
  APIKey,
} from "./types"

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api"
const API_DELAY = 500 // Simulated delay in ms

// Utility function to simulate API delays
const simulateApiDelay = (ms: number = API_DELAY) => new Promise((resolve) => setTimeout(resolve, ms))

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    await simulateApiDelay()
    return {
      success: true,
      data: {
        totalTenants: 24,
        activeDomains: 156,
        documentsIndexed: 2500000,
        averageSearchTime: 45,
        crawlsInProgress: 7,
        errorRate: 0.8,
      },
    }
  },

  getActivityLog: async () => {
    await simulateApiDelay()
    return {
      success: true,
      data: [
        { time: "2 hours ago", action: "Crawl completed for acme.com", status: "success" as const },
        { time: "4 hours ago", action: "New tenant created: TechCorp Inc", status: "success" as const },
        { time: "6 hours ago", action: "Domain reindex started for docs.company.io", status: "pending" as const },
        { time: "1 day ago", action: "Full platform backup completed", status: "success" as const },
      ],
    }
  },

  getSystemHealth: async () => {
    await simulateApiDelay()
    return {
      success: true,
      data: [
        { label: "Database", status: "Healthy" as const, percentage: 100 },
        { label: "Search Engine", status: "Healthy" as const, percentage: 99.5 },
        { label: "API Gateway", status: "Healthy" as const, percentage: 99.8 },
        { label: "Crawler Service", status: "Healthy" as const, percentage: 98.9 },
      ],
    }
  },
}

// Tenant API
export const tenantApi = {
  list: async (): Promise<ApiResponse<Tenant[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/tenants`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    })
    return await res.json()
  },

  create: async (input: CreateTenantInput): Promise<ApiResponse<Tenant>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/tenants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    })
    return await res.json()
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/tenants/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  update: async (id: string, data: Partial<Tenant>): Promise<ApiResponse<Tenant>> => {
    await simulateApiDelay()
    return { success: true, message: "Tenant updated successfully" }
  },
}

// Domain API
export const domainApi = {
  list: async (): Promise<ApiResponse<Domain[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/domains`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    })
    return await res.json()
  },

  create: async (input: { url: string, tenant: string }): Promise<ApiResponse<Domain>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    
    // Find tenant ID from name
    const tenantsRes = await fetch(`${API_BASE_URL}/tenants`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    const tenantsData = await tenantsRes.json()
    
    if (!tenantsData.success || !tenantsData.data) {
      return { success: false, error: "Failed to fetch tenants" }
    }
    
    const tenant = tenantsData.data.find((t: any) => t.name === input.tenant)
    if (!tenant) {
      return { success: false, error: "Tenant not found" }
    }
    
    const res = await fetch(`${API_BASE_URL}/domains`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        url: input.url,
        tenantId: tenant.id
      }),
    })
    return await res.json()
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/domains/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
  
  triggerCrawl: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/domains/${id}/crawl`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
}

// Crawl Jobs API
export const crawlApi = {
  list: async (): Promise<ApiResponse<CrawlJob[]>> => {
    await simulateApiDelay()
    return {
      success: true,
      data: [
        {
          id: "1",
          name: "Full Site Crawl - ACME",
          domain: "acme.com",
          schedule: "Weekly on Monday",
          status: "running",
          progress: 65,
          pagesProcessed: 1560,
          totalPages: 2400,
          startTime: "2024-01-11 10:30",
        },
        {
          id: "2",
          name: "Documentation Crawl",
          domain: "docs.acme.com",
          schedule: "Daily at 2:00 AM",
          status: "scheduled",
          progress: 100,
          pagesProcessed: 850,
          totalPages: 850,
          startTime: "2024-01-10 02:00",
        },
        {
          id: "3",
          name: "Blog Index Update",
          domain: "blog.company.io",
          schedule: "Every 6 hours",
          status: "paused",
          progress: 45,
          pagesProcessed: 320,
          totalPages: 710,
          startTime: "2024-01-11 06:15",
        },
        {
          id: "4",
          name: "API Documentation",
          domain: "api.company.io",
          schedule: "Every 4 hours",
          status: "running",
          progress: 82,
          pagesProcessed: 580,
          totalPages: 700,
          startTime: "2024-01-11 08:00",
        },
      ],
    }
  },
  
  // Trigger a crawl for a domain
  triggerCrawl: async (domainId: string): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/crawler/domains/${domainId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
  
  // Get crawl status for a domain
  getStatus: async (domainId: string): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/crawler/domains/${domainId}/status`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  updateJob: async (input: UpdateCrawlJobInput): Promise<ApiResponse<void>> => {
    await simulateApiDelay()
    const actions = {
      pause: "Crawl job paused successfully",
      resume: "Crawl job resumed successfully",
      restart: "Crawl job restarted successfully",
    }
    return { success: true, message: actions[input.action] }
  },

  configure: async (id: string, config: any): Promise<ApiResponse<void>> => {
    await simulateApiDelay()
    return { success: true, message: "Crawl job configured successfully" }
  },
}

// Analytics API
export const analyticsApi = {
  getSearchAnalytics: async (): Promise<ApiResponse<AnalyticsData>> => {
    await simulateApiDelay()
    return {
      success: true,
      data: {
        totalSearches: 2450000,
        averageResponseTime: 45,
        uniqueUsers: 156000,
        topSearches: [
          { query: "api documentation", count: 45230 },
          { query: "authentication", count: 38900 },
          { query: "deployment guide", count: 32150 },
          { query: "troubleshooting", count: 28700 },
          { query: "pricing", count: 24300 },
        ],
        searchTrend: [
          { date: "Jan 6", searches: 125000 },
          { date: "Jan 7", searches: 142000 },
          { date: "Jan 8", searches: 158000 },
          { date: "Jan 9", searches: 168000 },
          { date: "Jan 10", searches: 189000 },
          { date: "Jan 11", searches: 202000 },
        ],
      },
    }
  },

  getSearchTrend: async (days = 30): Promise<ApiResponse<any[]>> => {
    await simulateApiDelay()
    return { success: true, data: [] }
  },

  getTopQueries: async (limit = 10): Promise<ApiResponse<any[]>> => {
    await simulateApiDelay()
    return { success: true, data: [] }
  },
}

// Domain Analytics API
export const domainAnalyticsApi = {
  getAnalytics: async (): Promise<ApiResponse<DomainAnalyticsData[]>> => {
    await simulateApiDelay()
    return { success: true, data: [] }
  },

  getDomainAnalytics: async (domain: string): Promise<ApiResponse<DomainAnalyticsData>> => {
    await simulateApiDelay()
    return { success: true, data: {} as DomainAnalyticsData }
  },
}

// URL API
export const urlApi = {
  list: async (): Promise<ApiResponse<CrawlURL[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  listByDomain: async (domainId: string): Promise<ApiResponse<CrawlURL[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls/domain/${domainId}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  create: async (input: { url: string; domain_id: string; priority: string; depth: number }): Promise<ApiResponse<CrawlURL>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    })
    return await res.json()
  },

  update: async (id: string, input: { url?: string; priority?: string; depth?: number }): Promise<ApiResponse<CrawlURL>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    })
    return await res.json()
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  updateStatus: async (id: string, status: string, pageCount?: number): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/urls/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status, pageCount }),
    })
    return await res.json()
  },
}

// User API
export const userApi = {
  list: async (): Promise<ApiResponse<AdminUser[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/users`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    })
    const json = await res.json()
    return json
  },

  create: async (user: Pick<AdminUser, "name" | "email" | "role" | "level"> & { password: string; assignedDomain?: string | null }): Promise<ApiResponse<AdminUser>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(user),
    })
    const json = await res.json()
    return json
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    const json = await res.json()
    return json
  },
}

// API Key API
export const apiKeyApi = {
  list: async (): Promise<ApiResponse<APIKey[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/api-keys`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    })
    return await res.json()
  },

  getById: async (id: string): Promise<ApiResponse<APIKey>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/api-keys/${id}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    })
    return await res.json()
  },

  create: async (input: { name: string, domainId?: string, scope?: string[] }): Promise<ApiResponse<APIKey>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/api-keys`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    })
    return await res.json()
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/api-keys/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  revoke: async (id: string): Promise<ApiResponse<void>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/api-keys/${id}/revoke`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
}


// Search API
export const searchApi = {
  search: async (query: string, domainId?: string, limit = 20, offset = 0): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    
    let url = `${API_BASE_URL}/search?q=${encodeURIComponent(query)}`
    if (domainId) url += `&domain=${domainId}`
    if (limit) url += `&limit=${limit}`
    if (offset) url += `&offset=${offset}`
    
    const res = await fetch(url, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
  
  getStats: async (): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/search/stats`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
}

// Activities API
export const activitiesApi = {
  list: async (limit = 10): Promise<ApiResponse<any[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities?limit=${limit}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  listByEntityType: async (entityType: string, limit = 10): Promise<ApiResponse<any[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities/entity-type/${entityType}?limit=${limit}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  listByDomainId: async (domainId: string, limit = 10): Promise<ApiResponse<any[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities/domain/${domainId}?limit=${limit}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  listByTenantId: async (tenantId: string, limit = 10): Promise<ApiResponse<any[]>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities/tenant/${tenantId}?limit=${limit}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },

  create: async (activity: any): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(activity),
    })
    return await res.json()
  },

  addSample: async (): Promise<ApiResponse<any>> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    const res = await fetch(`${API_BASE_URL}/activities/sample`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    return await res.json()
  },
}

// Export all APIs grouped
export const api = {
  dashboard: dashboardApi,
  tenants: tenantApi,
  domains: domainApi,
  crawls: crawlApi,
  analytics: analyticsApi,
  domainAnalytics: domainAnalyticsApi,
  urls: urlApi,
  users: userApi,
  apiKeys: apiKeyApi,
  search: searchApi,
  activities: activitiesApi,
}
