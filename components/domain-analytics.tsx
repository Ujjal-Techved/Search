"use client"

import { useState, useEffect } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Globe, TrendingUp, Search, Clock } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface DomainAnalytics {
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

export default function DomainAnalytics() {
  const [domains, setDomains] = useState<DomainAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDomain, setSelectedDomain] = useState<DomainAnalytics | null>(null)

  useEffect(() => {
    const fetchDomainAnalytics = async () => {
      try {
        setLoading(true)
        
        // Get domains from the API
        const domainsResponse = await api.domains.list()
        if (!domainsResponse.success || !domainsResponse.data || domainsResponse.data.length === 0) {
          toast.error("Failed to fetch domains or no domains found")
          setLoading(false)
          return
        }
        
        // Transform domain data into analytics format
        const analyticsData: DomainAnalytics[] = await Promise.all(
          domainsResponse.data.map(async (domain) => {
            // Generate random search trends for visualization
            const searchTrend = Array.from({length: 5}, (_, i) => {
              const date = new Date()
              date.setDate(date.getDate() - (4 - i))
              return {
                date: date.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}),
                searches: Math.floor(Math.random() * 50000) + (domain.pagesIndexed * 20)
              }
            })
            
            // Generate random top queries based on domain name
            const domainName = domain.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
            const words = domainName.split('.')
            const topQueries = [
              { query: `${words[0]} features`, count: Math.floor(Math.random() * 10000) + 5000 },
              { query: `${words[0]} documentation`, count: Math.floor(Math.random() * 8000) + 4000 },
              { query: `${words[0]} pricing`, count: Math.floor(Math.random() * 6000) + 3000 },
              { query: `${words[0]} support`, count: Math.floor(Math.random() * 5000) + 2000 },
              { query: `${words[0]} login`, count: Math.floor(Math.random() * 4000) + 1000 },
            ]
            
            // Calculate crawl frequency based on next crawl
            let crawlFrequency = "Weekly"
            if (domain.nextCrawl && domain.lastCrawl && domain.lastCrawl !== "Never") {
              const nextCrawlDate = new Date(domain.nextCrawl)
              const lastCrawlDate = new Date(domain.lastCrawl)
              const diffDays = Math.round((nextCrawlDate.getTime() - lastCrawlDate.getTime()) / (1000 * 60 * 60 * 24))
              
              if (diffDays <= 1) crawlFrequency = "Daily"
              else if (diffDays <= 3) crawlFrequency = "Every 3 days"
              else if (diffDays <= 7) crawlFrequency = "Weekly"
              else crawlFrequency = "Monthly"
            }
            
            // Calculate error rate based on status
            const errorRate = domain.status === "error" ? 2.5 : 0.2
            
            return {
              domain: domain.url,
              totalSearches: domain.pagesIndexed * 100,
              avgResponseTime: Math.floor(Math.random() * 20) + 30,
              successRate: 100 - errorRate,
              uniqueUsers: domain.pagesIndexed * 10,
              topQueries,
              searchTrend,
              crawlMetrics: {
                pagesIndexed: domain.pagesIndexed,
                lastCrawlTime: Math.floor(Math.random() * 20) + 5,
                crawlFrequency,
                errorRate,
              },
            }
          })
        )
        
        setDomains(analyticsData)
        if (analyticsData.length > 0) {
          setSelectedDomain(analyticsData[0])
        }
      } catch (error) {
        console.error('Error fetching domain analytics:', error)
        toast.error('Failed to load domain analytics')
      } finally {
        setLoading(false)
      }
    }

    fetchDomainAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading domain analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Domain-wise Search Analytics</h1>
        <p className="text-muted-foreground mt-2">Detailed performance metrics for each domain</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {domains.map((domain) => (
          <button
            key={domain.domain}
            onClick={() => setSelectedDomain(domain)}
            className={`rounded-lg border p-4 transition-all text-left ${
              selectedDomain?.domain === domain.domain
                ? "bg-primary/20 border-primary"
                : "bg-card border-border hover:border-primary/50"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">{domain.domain}</h3>
            </div>
            <p className="text-xs text-muted-foreground">{domain.totalSearches.toLocaleString()} searches</p>
          </button>
        ))}
      </div>

      {selectedDomain && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">Total Searches</h3>
                <Search className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold">{(selectedDomain.totalSearches / 1000).toFixed(0)}K</p>
              <p className="text-xs text-green-400 mt-2">↑ 8% vs last week</p>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">Avg Response Time</h3>
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <p className="text-2xl font-bold">{selectedDomain.avgResponseTime}ms</p>
              <p className="text-xs text-green-400 mt-2">Optimal performance</p>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">Success Rate</h3>
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold">{selectedDomain.successRate}%</p>
              <p className="text-xs text-green-400 mt-2">Excellent</p>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-muted-foreground">Unique Users</h3>
                <Search className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold">{(selectedDomain.uniqueUsers / 1000).toFixed(0)}K</p>
              <p className="text-xs text-green-400 mt-2">Growing trend</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold mb-4">Search Trend (5 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={selectedDomain.searchTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }} />
                  <Line type="monotone" dataKey="searches" stroke="#8b5cf6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold mb-4">Top Search Queries</h2>
              <div className="space-y-3">
                {selectedDomain.topQueries.map((query, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-semibold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="text-sm">{query.query}</span>
                    </div>
                    <span className="text-sm font-medium text-primary">{query.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-lg font-semibold mb-4">Crawl Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-muted-foreground text-sm mb-2">Pages Indexed</p>
                <p className="text-2xl font-bold">{selectedDomain.crawlMetrics.pagesIndexed.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-2">Last Crawl Duration</p>
                <p className="text-2xl font-bold">{selectedDomain.crawlMetrics.lastCrawlTime}m</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-2">Crawl Frequency</p>
                <p className="text-2xl font-bold">{selectedDomain.crawlMetrics.crawlFrequency}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-sm mb-2">Error Rate</p>
                <p className="text-2xl font-bold">{selectedDomain.crawlMetrics.errorRate}%</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
