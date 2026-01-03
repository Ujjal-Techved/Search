"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Trash2, Edit2, LinkIcon } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface CrawlURL {
  id: string
  url: string
  domain: string
  status: "pending" | "crawling" | "indexed" | "failed"
  lastIndexed: string
  priority: "high" | "medium" | "low"
  depth: number
  pageCount: number
}

export default function URLManagement() {
  const [urls, setUrls] = useState<CrawlURL[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filterDomain, setFilterDomain] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [formData, setFormData] = useState({ url: "", domain: "", priority: "medium", depth: 3 })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [availableDomains, setAvailableDomains] = useState<{id: string, url: string}[]>([])

  useEffect(() => {
    const fetchURLs = async () => {
      try {
        setLoading(true)
        const response = await api.urls.list()
        
        if (response.success && response.data) {
          setUrls(response.data)
        } else {
          toast.error("Failed to load URLs")
          setUrls([])
        }
      } catch (error) {
        console.error("Error fetching URLs:", error)
        toast.error("Failed to load URLs")
        setUrls([])
      } finally {
        setLoading(false)
      }
    }
    
    // Also fetch domains for the form
    const fetchDomains = async () => {
      try {
        const response = await api.domains.list()
        if (response.success && response.data) {
          setAvailableDomains(response.data.map(d => ({ id: d.id.toString(), url: d.url })))
        }
      } catch (error) {
        console.error("Error fetching domains:", error)
        toast.error("Failed to load domains")
      }
    }

    fetchURLs()
    fetchDomains()
  }, [])

  const filteredURLs = urls.filter((item) => {
    const domainMatch = !filterDomain || item.domain === filterDomain
    const statusMatch = !filterStatus || item.status === filterStatus
    return domainMatch && statusMatch
  })

  const handleAddURL = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await api.urls.create({
        url: formData.url,
        domain_id: formData.domain,
        priority: formData.priority,
        depth: formData.depth
      })
      
      if (response.success && response.data) {
        toast.success("URL added successfully")
        setUrls([...urls, response.data])
        setFormData({ url: "", domain: "", priority: "medium", depth: 3 })
        setShowForm(false)
      } else {
        toast.error(response.error || "Failed to add URL")
      }
    } catch (error) {
      console.error("Error adding URL:", error)
      toast.error("Failed to add URL")
    }
  }

  const handleDeleteURL = async (id: string) => {
    try {
      const response = await api.urls.delete(id)
      
      if (response.success) {
        toast.success("URL deleted successfully")
        setUrls(urls.filter((u) => u.id !== id))
      } else {
        toast.error(response.error || "Failed to delete URL")
      }
    } catch (error) {
      console.error("Error deleting URL:", error)
      toast.error("Failed to delete URL")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "indexed":
        return "bg-green-500/20 text-green-400"
      case "crawling":
        return "bg-blue-500/20 text-blue-400"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400"
      case "failed":
        return "bg-red-500/20 text-red-400"
      default:
        return ""
    }
  }

  const domains = Array.from(new Set(urls.map((u) => u.domain)))
  const uniqueDomainNames = availableDomains.length > 0 ? availableDomains : urls.map(u => ({ id: '0', url: u.domain }))

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading URLs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">URL Management</h1>
          <p className="text-muted-foreground mt-2">Add and manage URLs for crawling</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add URL
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg border border-border p-6">
          <form onSubmit={handleAddURL} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">URL</label>
              <input
                type="url"
                required
                placeholder="https://example.com"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Domain</label>
                <select
                  required
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select domain...</option>
                  {availableDomains.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.url}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Crawl Depth</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.depth}
                  onChange={(e) => setFormData({ ...formData, depth: Number.parseInt(e.target.value) })}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Add URL
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 bg-muted text-muted-foreground px-4 py-2 rounded-lg hover:bg-muted/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card rounded-lg border border-border p-4 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Filter by Domain</label>
          <select
            value={filterDomain}
            onChange={(e) => setFilterDomain(e.target.value)}
            className="bg-input border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Domains</option>
            {uniqueDomainNames.map((d) => (
              <option key={d.id || d.url} value={d.url}>
                {d.url}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Filter by Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-input border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Status</option>
            <option value="indexed">Indexed</option>
            <option value="crawling">Crawling</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div className="flex-1 flex items-end">
          <p className="text-sm text-muted-foreground">{filteredURLs.length} URLs found</p>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredURLs.map((urlItem) => (
          <div
            key={urlItem.id}
            className="bg-card rounded-lg border border-border p-4 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <LinkIcon className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">{urlItem.url}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(urlItem.status)}`}>
                    {urlItem.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground mt-3">
                  <div>
                    <p className="text-xs">Domain</p>
                    <p className="font-medium text-foreground">{urlItem.domain}</p>
                  </div>
                  <div>
                    <p className="text-xs">Priority</p>
                    <p className="font-medium text-foreground capitalize">{urlItem.priority}</p>
                  </div>
                  <div>
                    <p className="text-xs">Pages Indexed</p>
                    <p className="font-medium text-foreground">{urlItem.pageCount}</p>
                  </div>
                  <div>
                    <p className="text-xs">Last Indexed</p>
                    <p className="font-medium text-foreground">{urlItem.lastIndexed}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteURL(urlItem.id)}
                  className="p-2 hover:bg-destructive/20 rounded-lg transition-colors text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
