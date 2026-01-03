"use client"

import { useState, useEffect } from "react"
import { Play, Pause, SettingsIcon, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface CrawlJob {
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

export default function CrawlingControls() {
  const [crawlJobs, setCrawlJobs] = useState<CrawlJob[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDomains = async () => {
      try {
        setLoading(true)
        const response = await api.domains.list()
        if (response.success && response.data) {
          // Convert domains to crawl jobs format
          const jobs: CrawlJob[] = response.data.map(domain => {
            // Calculate progress based on status
            let progress = 0
            let status: "running" | "paused" | "scheduled" = "scheduled"
            
            switch (domain.status) {
              case "crawling":
                status = "running"
                progress = 50 // Estimate since we don't know exact progress
                break
              case "indexed":
                status = "scheduled" // Completed but scheduled for next run
                progress = 100
                break
              case "pending":
                status = "scheduled"
                progress = 0
                break
              case "error":
                status = "paused"
                progress = 0
                break
            }
            
            return {
              id: domain.id,
              name: `Crawl - ${domain.url}`,
              domain: domain.url,
              schedule: domain.nextCrawl ? `Next: ${new Date(domain.nextCrawl).toLocaleString()}` : "Not scheduled",
              status,
              progress,
              pagesProcessed: domain.pagesIndexed,
              totalPages: domain.pagesIndexed > 0 ? domain.pagesIndexed : 100, // Estimate if no pages yet
              startTime: domain.lastCrawl !== "Never" ? new Date(domain.lastCrawl).toLocaleString() : "Not started"
            }
          })
          
          setCrawlJobs(jobs)
        } else {
          toast.error("Failed to fetch domains")
          setCrawlJobs([])
        }
      } catch (error) {
        console.error("Error fetching domains:", error)
        toast.error("Failed to load domains")
        setCrawlJobs([])
      } finally {
        setLoading(false)
      }
    }

    fetchDomains()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-500/20 text-green-400"
      case "paused":
        return "bg-yellow-500/20 text-yellow-400"
      case "scheduled":
        return "bg-blue-500/20 text-blue-400"
      default:
        return ""
    }
  }
  
  const handleTriggerCrawl = async (id: string) => {
    try {
      // Call the crawler API to trigger a crawl for this domain
      const response = await api.crawls.triggerCrawl(id)
      
      if (response.success) {
        toast.success("Crawl triggered successfully")
        
        // Update the job status in the UI
        setCrawlJobs(crawlJobs.map(job => {
          if (job.id === id) {
            return {
              ...job,
              status: "running",
              progress: 0,
              startTime: new Date().toLocaleString()
            }
          }
          return job
        }))
      } else {
        toast.error(response.error || "Failed to trigger crawl")
      }
    } catch (error) {
      console.error("Error triggering crawl:", error)
      toast.error("Failed to trigger crawl")
    }
  }
  
  const handleViewStatus = async (id: string) => {
    try {
      // Call the crawler API to get the status for this domain
      const response = await api.crawls.getStatus(id)
      
      if (response.success && response.data) {
        const domainStatus = response.data
        
        toast.info(
          <div className="space-y-2">
            <p className="font-medium">Domain Status: {domainStatus.url}</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">Status</p>
                <p>{domainStatus.status}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pages Indexed</p>
                <p>{domainStatus.pagesIndexed}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Crawl</p>
                <p>{domainStatus.lastCrawl}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Next Crawl</p>
                <p>{domainStatus.nextCrawl}</p>
              </div>
            </div>
          </div>,
          { duration: 5000 }
        )
      } else {
        toast.error(response.error || "Failed to get domain status")
      }
    } catch (error) {
      console.error("Error getting domain status:", error)
      toast.error("Failed to get domain status")
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading crawl jobs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Crawling & Indexing</h1>
        <p className="text-muted-foreground mt-2">Manage and monitor your crawling jobs</p>
      </div>

      <div className="grid gap-4">
        {crawlJobs.map((job) => (
          <div
            key={job.id}
            className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">{job.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{job.domain}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                {job.status}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progress</span>
                  <span className="text-sm text-muted-foreground">
                    {job.pagesProcessed} / {job.totalPages} pages
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-accent to-primary h-2 rounded-full transition-all duration-500"
                    style={{ width: `${job.progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{job.progress}% complete</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Schedule</p>
                  <p className="text-sm font-medium">{job.schedule}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Started</p>
                  <p className="text-sm font-medium">{job.startTime}</p>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => handleTriggerCrawl(job.id)}
                  className="flex items-center gap-2 px-3 py-1 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Trigger Crawl
                </button>
                <button 
                  onClick={() => handleViewStatus(job.id)}
                  className="flex items-center gap-2 px-3 py-1 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors text-sm font-medium"
                >
                  <SettingsIcon className="w-4 h-4" />
                  View Status
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
