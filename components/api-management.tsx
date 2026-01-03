"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Trash2, Copy, Eye, EyeOff, Key } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface APIKey {
  id: string
  name: string
  key: string
  masked: string
  domain: string
  scope: string[]
  createdAt: string
  lastUsed: string
  status: "active" | "revoked"
}

interface Domain {
  id: string
  name: string
  url: string
}

export default function APIManagement() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([])
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<string>("")
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState({ name: "", domain: "", scope: ["read"] as string[] })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch domains for dropdown first
        const domainsResponse = await api.domains.list()
        if (domainsResponse.success && domainsResponse.data) {
          const domainOptions = domainsResponse.data.map(d => ({ 
            id: d.id, 
            name: d.url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
            url: d.url
          }))
          setDomains(domainOptions)
          
          // Set default selected domain if available
          if (domainOptions.length > 0) {
            setSelectedDomain(domainOptions[0].url)
          }
          
          // Fetch API keys
          const apiKeysResponse = await api.apiKeys.list()
          if (apiKeysResponse.success && apiKeysResponse.data) {
            console.log("API Keys received:", apiKeysResponse.data)
            setApiKeys(apiKeysResponse.data)
          } else {
            toast.error("Failed to fetch API keys")
            setApiKeys([])
          }
        } else {
          toast.error("Failed to fetch domains")
          setDomains([])
          setApiKeys([])
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        toast.error("Failed to load data")
        setApiKeys([])
        setDomains([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleAddAPIKey = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Find domain ID from selected domain URL
      const selectedDomainObj = domains.find(d => d.url === formData.domain)
      if (!selectedDomainObj) {
        toast.error("Please select a valid domain")
        return
      }
      
      const response = await api.apiKeys.create({
        name: formData.name,
        domainId: selectedDomainObj.id,
        scope: formData.scope
      })
      
      if (response.success && response.data) {
        toast.success(`API key ${formData.name} created successfully`)
        
        // Show the key only once
        if (response.data.key) {
          toast.info(
            <div className="space-y-2">
              <p>Your API key (shown only once):</p>
              <code className="block bg-muted p-2 rounded text-xs font-mono break-all">
                {response.data.key}
              </code>
              <p className="text-xs">Make sure to copy this key now. You won't be able to see it again.</p>
            </div>,
            { duration: 10000 }
          )
        }
        
        setApiKeys([...apiKeys, response.data])
        setFormData({ name: "", domain: "", scope: ["read"] })
        setShowForm(false)
      } else {
        toast.error(response.error || "Failed to create API key")
      }
    } catch (error) {
      console.error("Error creating API key:", error)
      toast.error("Failed to create API key")
    }
  }

  const handleCopyKey = (key: string, masked: string) => {
    if (key) {
      navigator.clipboard.writeText(key)
      toast.success("API key copied to clipboard")
    } else {
      // If full key is not available, copy the masked version
      navigator.clipboard.writeText(masked)
      toast.info("Only masked API key is available for copying")
    }
  }

  const handleDeleteKey = async (id: string) => {
    try {
      const response = await api.apiKeys.delete(id)
      if (response.success) {
        toast.success("API key deleted successfully")
        setApiKeys(apiKeys.filter((k) => k.id !== id))
      } else {
        toast.error(response.error || "Failed to delete API key")
      }
    } catch (error) {
      console.error("Error deleting API key:", error)
      toast.error("Failed to delete API key")
    }
  }

  const toggleKeyVisibility = async (id: string) => {
    const newVisible = new Set(visibleKeys)
    
    if (newVisible.has(id)) {
      // Hide the key
      newVisible.delete(id)
      setVisibleKeys(newVisible)
      return
    }
    
    try {
      // Fetch the full API key
      const response = await api.apiKeys.getById(id)
      
      if (response.success && response.data && response.data.key) {
        // Update the API key in our local state with the full key
        setApiKeys(apiKeys.map(key => {
          if (key.id === id && response.data) {
            return { ...key, key: response.data.key }
          }
          return key
        }))
        
        // Show the key
        newVisible.add(id)
        setVisibleKeys(newVisible)
        toast.success("API key revealed - make sure no one is looking!")
      } else {
        toast.error("Failed to retrieve the full API key")
      }
    } catch (error) {
      console.error("Error fetching full API key:", error)
      toast.error("Failed to retrieve the full API key")
    }
  }

  // Debug logs
  console.log("Selected domain:", selectedDomain)
  console.log("Available API keys:", apiKeys)
  console.log("Available domains:", domains)
  
  // Filter API keys based on full domain URL
  const filteredKeys = selectedDomain ? apiKeys.filter((k) => k.domain === selectedDomain) : apiKeys

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading API keys...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">API Key Management</h1>
          <p className="text-muted-foreground mt-2">Create and manage domain-level API keys</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create API Key
        </button>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">Filter by Domain:</label>
        <select
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
          className="bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All domains</option>
          {domains.map((d) => (
            <option key={d.id} value={d.url}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg border border-border p-6">
          <form onSubmit={handleAddAPIKey} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Key Name</label>
              <input
                type="text"
                required
                placeholder="Production API"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Domain</label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                required
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select a domain...</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.url}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-3">Scopes</label>
              <div className="space-y-2">
                {["read", "write"].map((scope) => (
                  <label key={scope} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.scope.includes(scope)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({ ...formData, scope: [...formData.scope, scope] })
                        } else {
                          setFormData({ ...formData, scope: formData.scope.filter((s) => s !== scope) })
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-600 accent-primary"
                    />
                    <span className="text-sm capitalize">{scope}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create API Key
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
        {filteredKeys.map((apiKey) => (
          <div
            key={apiKey.id}
            className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Key className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">{apiKey.name}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      apiKey.status === "active" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {apiKey.status}
                  </span>
                </div>

                <div className="bg-muted rounded-lg p-3 my-3 flex items-center justify-between gap-2">
                  <code className="text-sm font-mono text-muted-foreground truncate">
                    {visibleKeys.has(apiKey.id) && apiKey.key ? apiKey.key : apiKey.masked}
                  </code>
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleKeyVisibility(apiKey.id)}
                      className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                      title="Toggle key visibility"
                    >
                      {visibleKeys.has(apiKey.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleCopyKey(apiKey.key, apiKey.masked)}
                      className="p-1 hover:bg-background rounded transition-colors text-muted-foreground hover:text-foreground"
                      title="Copy to clipboard"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Domain</p>
                    <p className="font-medium text-foreground">{apiKey.domain}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Scopes</p>
                    <p className="font-medium text-foreground capitalize">{apiKey.scope.join(", ")}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Created</p>
                    <p className="font-medium text-foreground">{apiKey.createdAt}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Last Used</p>
                    <p className="font-medium text-foreground">{apiKey.lastUsed}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDeleteKey(apiKey.id)}
                className="p-2 hover:bg-destructive/20 rounded-lg transition-colors text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredKeys.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No API keys for {selectedDomain} yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
