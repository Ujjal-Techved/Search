// React hooks for API data fetching with SWR

import useSWR from "swr"
import { api } from "./api-client"

// Fetcher function for SWR
const fetcher = (fn: () => Promise<any>) => fn()

// Dashboard hooks
export const useDashboardStats = () => {
  const { data, error, isLoading } = useSWR("dashboard-stats", () => api.dashboard.getStats())
  return { stats: data?.data, isLoading, error }
}

export const useActivityLog = () => {
  const { data, error, isLoading } = useSWR("activity-log", () => api.dashboard.getActivityLog())
  return { activities: data?.data, isLoading, error }
}

export const useSystemHealth = () => {
  const { data, error, isLoading } = useSWR("system-health", () => api.dashboard.getSystemHealth())
  return { health: data?.data, isLoading, error }
}

// Tenant hooks
export const useTenants = () => {
  const { data, error, isLoading, mutate } = useSWR("tenants", () => api.tenants.list())
  return { tenants: data?.data, isLoading, error, mutate }
}

export const useCreateTenant = () => {
  return async (input: Parameters<typeof api.tenants.create>[0]) => {
    const response = await api.tenants.create(input)
    return response
  }
}

// Domain hooks
export const useDomains = () => {
  const { data, error, isLoading, mutate } = useSWR("domains", () => api.domains.list())
  return { domains: data?.data, isLoading, error, mutate }
}

export const useCreateDomain = () => {
  return async (input: Parameters<typeof api.domains.create>[0]) => {
    const response = await api.domains.create(input)
    return response
  }
}

// Crawl hooks
export const useCrawlJobs = () => {
  const { data, error, isLoading, mutate } = useSWR("crawl-jobs", () => api.crawls.list())
  return { jobs: data?.data, isLoading, error, mutate }
}

export const useUpdateCrawlJob = () => {
  return async (input: Parameters<typeof api.crawls.updateJob>[0]) => {
    const response = await api.crawls.updateJob(input)
    return response
  }
}

// Analytics hooks
export const useSearchAnalytics = () => {
  const { data, error, isLoading } = useSWR("search-analytics", () => api.analytics.getSearchAnalytics())
  return { analytics: data?.data, isLoading, error }
}
