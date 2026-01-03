"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Trash2, RefreshCw, Globe } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface Domain {
  id: string
  url: string
  tenant: string
  status: "crawling" | "indexed" | "pending" | "error"
  pagesIndexed: number
  lastCrawl: string
  nextCrawl: string
}

export default function DomainConfig() {
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ url: "", tenant: "" })

  const [tenants, setTenants] = useState<{id: string, name: string}[]>([])
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch domains
        const domainsResponse = await api.domains.list()
        if (domainsResponse.success && domainsResponse.data) {
          setDomains(domainsResponse.data)
        } else {
          toast.error("Failed to fetch domains")
          setDomains([])
        }
        
        // Fetch tenants for dropdown
        const tenantsResponse = await api.tenants.list()
        if (tenantsResponse.success && tenantsResponse.data) {
          setTenants(tenantsResponse.data.map(t => ({ id: t.id, name: t.name })))
        } else {
          toast.error("Failed to fetch tenants")
          setTenants([])
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        toast.error("Failed to load data")
        setDomains([])
        setTenants([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Find tenant ID from selected tenant name
      const selectedTenant = tenants.find(t => t.name === formData.tenant)
      if (!selectedTenant) {
        toast.error("Please select a valid tenant")
        return
      }
      
      const response = await api.domains.create({
        url: formData.url,
        tenant: selectedTenant.name
      })
      
      if (response.success && response.data) {
        toast.success(`Domain ${formData.url} added successfully`)
        setDomains([...domains, response.data])
        setFormData({ url: "", tenant: "" })
        setShowForm(false)
      } else {
        toast.error(response.error || "Failed to add domain")
      }
    } catch (error) {
      console.error("Error adding domain:", error)
      toast.error("Failed to add domain")
    }
  }

  const handleDeleteDomain = async (id: string) => {
    try {
      const response = await api.domains.delete(id)
      if (response.success) {
        toast.success("Domain deleted successfully")
        setDomains(domains.filter((d) => d.id !== id))
      } else {
        toast.error(response.error || "Failed to delete domain")
      }
    } catch (error) {
      console.error("Error deleting domain:", error)
      toast.error("Failed to delete domain")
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
      case "error":
        return "bg-red-500/20 text-red-400"
      default:
        return ""
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading domains...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Domain Configuration</h1>
          <p className="text-muted-foreground mt-2">Configure domains for crawling and indexing</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Domain
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg border border-border p-6">
          <form onSubmit={handleAddDomain} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Domain URL</label>
              <input
                type="url"
                required
                placeholder="https://example.com"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tenant</label>
              <select
                required
                value={formData.tenant}
                onChange={(e) => setFormData({ ...formData, tenant: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select tenant...</option>
                {tenants.map(tenant => (
                  <option key={tenant.id} value={tenant.name}>{tenant.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Add Domain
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

      <div className="grid gap-4">
        {domains.map((domain) => (
          <div
            key={domain.id}
            className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold">{domain.url}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(domain.status)}`}>
                    {domain.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">Tenant: {domain.tenant}</p>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Pages Indexed</p>
                    <p className="font-semibold">{domain.pagesIndexed.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Crawl</p>
                    <p className="font-semibold">{domain.lastCrawl}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Next Crawl</p>
                    <p className="font-semibold">{domain.nextCrawl}</p>
                  </div>
                  <div></div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteDomain(domain.id)}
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
