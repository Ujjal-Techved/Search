"use client"

import { useEffect, useState } from "react"
import StatCard from "./stat-card"
import { Activity, Database, Search, AlertCircle, Settings, Globe } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"
import RecentActivity from "./recent-activity"

interface DashboardStats {
  totalTenants: number
  activeDomains: number
  documentsIndexed: number
  averageSearchTime: number
  crawlsInProgress: number
  errorRate: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        
        // Get tenant count
        const tenantsResponse = await api.tenants.list()
        const totalTenants = tenantsResponse.success ? tenantsResponse.data?.length || 0 : 0
        
        // Get domains count and status
        const domainsResponse = await api.domains.list()
        const domains = domainsResponse.success ? domainsResponse.data || [] : []
        const activeDomains = domains.filter(d => d.status === 'indexed' || d.status === 'crawling').length
        
        // Calculate total documents indexed
        const documentsIndexed = domains.reduce((sum, domain) => sum + domain.pagesIndexed, 0)
        
        // Get crawls in progress
        const crawlsInProgress = domains.filter(d => d.status === 'crawling').length
        
        // Get error rate
        const domainsWithErrors = domains.filter(d => d.status === 'error').length
        const errorRate = domains.length > 0 ? (domainsWithErrors / domains.length) * 100 : 0
        
        // Get search stats if available
        let averageSearchTime = 45 // Default fallback value
        try {
          const searchStatsResponse = await fetch('/api/search/stats', {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("auth_token") || ""}`
            }
          })
          const searchStats = await searchStatsResponse.json()
          if (searchStats.success && searchStats.data && searchStats.data.processingTimeMs) {
            averageSearchTime = searchStats.data.processingTimeMs
          }
        } catch (error) {
          console.error('Error fetching search stats:', error)
        }
        
        setStats({
          totalTenants,
          activeDomains,
          documentsIndexed,
          averageSearchTime,
          crawlsInProgress,
          errorRate: parseFloat(errorRate.toFixed(1))
        })
      } catch (error) {
        console.error('Error fetching dashboard stats:', error)
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-balance">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">Real-time monitoring of your search platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Tenants"
          value={stats!.totalTenants.toString()}
          icon={<Settings className="w-5 h-5" />}
          trend="+2 this week"
        />
        <StatCard
          title="Active Domains"
          value={stats!.activeDomains.toString()}
          icon={<Globe className="w-5 h-5" />}
          trend="+12 this month"
        />
        <StatCard
          title="Documents Indexed"
          value={`${(stats!.documentsIndexed / 1000000).toFixed(1)}M`}
          icon={<Database className="w-5 h-5" />}
          trend="+450K this week"
        />
        <StatCard
          title="Avg Search Time"
          value={`${stats!.averageSearchTime}ms`}
          icon={<Search className="w-5 h-5" />}
          trend="-12ms improvement"
        />
        <StatCard
          title="Active Crawls"
          value={stats!.crawlsInProgress.toString()}
          icon={<Activity className="w-5 h-5" />}
          trend="Running smoothly"
        />
        <StatCard
          title="Error Rate"
          value={`${stats!.errorRate}%`}
          icon={<AlertCircle className="w-5 h-5" />}
          trend="Within tolerance"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-card rounded-lg border border-border p-6">
          <RecentActivity limit={5} />  
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold mb-4">System Health</h2>
          <div className="space-y-4">
            {[
              { label: "Database", status: "Healthy", percentage: 100 },
              { label: "Search Engine", status: "Healthy", percentage: 99.5 },
              { label: "API Gateway", status: "Healthy", percentage: 99.8 },
              { label: "Crawler Service", status: "Healthy", percentage: 98.9 },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-xs text-muted-foreground">{item.percentage}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: `${item.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
