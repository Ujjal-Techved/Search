// Constants and configuration

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api",
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
}

export const CRAWL_STATUS = {
  RUNNING: "running",
  PAUSED: "paused",
  SCHEDULED: "scheduled",
  COMPLETED: "completed",
  ERROR: "error",
} as const

export const DOMAIN_STATUS = {
  INDEXED: "indexed",
  CRAWLING: "crawling",
  PENDING: "pending",
  ERROR: "error",
} as const

export const TENANT_STATUS = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  DELETED: "deleted",
} as const

export const STATUS_COLORS = {
  success: "bg-green-500/20 text-green-400",
  pending: "bg-yellow-500/20 text-yellow-400",
  error: "bg-red-500/20 text-red-400",
  running: "bg-blue-500/20 text-blue-400",
  indexed: "bg-green-500/20 text-green-400",
  crawling: "bg-blue-500/20 text-blue-400",
  scheduled: "bg-blue-500/20 text-blue-400",
  suspended: "bg-red-500/20 text-red-400",
  active: "bg-green-500/20 text-green-400",
} as const
