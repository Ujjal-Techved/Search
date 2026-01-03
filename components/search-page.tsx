"use client"

import React, { useState, useEffect } from "react"
import { Search, Filter, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface SearchResult {
  id: string
  url: string
  title: string
  content: string
  domain: string
  domain_id: number
  crawled_at: string
}

interface SearchResponse {
  hits: SearchResult[]
  query: string
  processingTimeMs: number
  estimatedTotalHits: number
}

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<string>("")
  const [domains, setDomains] = useState<{ id: string, url: string }[]>([])
  const [stats, setStats] = useState<{ numberOfDocuments: number } | null>(null)
  const [totalHits, setTotalHits] = useState(0)
  const [processingTime, setProcessingTime] = useState(0)

  // Fetch domains for filter dropdown
  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await api.domains.list()
        if (response.success && response.data) {
          setDomains(response.data.map(d => ({ id: d.id, url: d.url })))
        }
      } catch (error) {
        console.error("Error fetching domains:", error)
      }
    }

    const fetchStats = async () => {
      try {
        const response = await api.search.getStats()
        if (response.success && response.data) {
          setStats(response.data)
        }
      } catch (error) {
        console.error("Error fetching search stats:", error)
      }
    }

    fetchDomains()
    fetchStats()
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!query.trim()) {
      toast.error("Please enter a search query")
      return
    }
    
    setLoading(true)
    try {
      // Use the API client for search
      const response = await api.search.search(query, selectedDomain || undefined)
      
      if (response.success && response.data) {
        const searchResponse = response.data as SearchResponse
        setResults(searchResponse.hits)
        setTotalHits(searchResponse.estimatedTotalHits)
        setProcessingTime(searchResponse.processingTimeMs)
      } else {
        setResults([])
        toast.error(response.error || "Search failed")
      }
    } catch (error) {
      console.error("Error searching:", error)
      toast.error("Search failed")
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  // Highlight search terms in content
  const highlightText = (text: string, query: string) => {
    if (!query) return text
    
    const parts = text.split(new RegExp(`(${query})`, "gi"))
    
    return parts.map((part, i) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <mark key={i} className="bg-yellow-200 text-black">{part}</mark> 
        : part
    )
  }

  // Extract a snippet of text around the search term
  const getContentSnippet = (content: string, query: string, length = 200) => {
    if (!content) return ""
    
    const lowerContent = content.toLowerCase()
    const lowerQuery = query.toLowerCase()
    const index = lowerContent.indexOf(lowerQuery)
    
    if (index === -1) return content.substring(0, length) + "..."
    
    const start = Math.max(0, index - length / 2)
    const end = Math.min(content.length, index + query.length + length / 2)
    
    return (start > 0 ? "..." : "") + 
           content.substring(start, end) + 
           (end < content.length ? "..." : "")
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Search</h1>
        <p className="text-muted-foreground mt-2">
          Search across {stats?.numberOfDocuments || 0} indexed documents
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for anything..."
                  className="w-full pl-10 pr-4 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="w-full md:w-64">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                >
                  <option value="">All domains</option>
                  {domains.map((domain) => (
                    <option key={domain.id} value={domain.id}>
                      {domain.url}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Search"
              )}
            </button>
          </div>
        </form>
      </div>

      {results.length > 0 && (
        <div className="text-sm text-muted-foreground">
          Found {totalHits} results in {processingTime}ms
        </div>
      )}

      <div className="space-y-6">
        {results.map((result) => (
          <div
            key={result.id}
            className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors"
          >
            <h2 className="text-xl font-semibold mb-2">
              {highlightText(result.title, query)}
            </h2>
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline text-sm mb-4 block truncate"
            >
              {result.url}
            </a>
            <p className="text-muted-foreground mb-4">
              {highlightText(getContentSnippet(result.content, query), query)}
            </p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Domain: {result.domain}</span>
              <span>Crawled: {new Date(result.crawled_at).toLocaleDateString()}</span>
            </div>
          </div>
        ))}

        {query && results.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No results found for "{query}"</p>
          </div>
        )}
      </div>
    </div>
  )
}
