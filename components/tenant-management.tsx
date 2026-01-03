"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Trash2, Edit2 } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface Tenant {
  id: string
  name: string
  email: string
  domainCount: number
  documentsIndexed: number
  createdAt: string
  status: "active" | "suspended"
}

export default function TenantManagement() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: "", email: "" })

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        setLoading(true)
        const response = await api.tenants.list()
        if (response.success && response.data) {
          setTenants(response.data)
        } else {
          toast.error("Failed to fetch tenants")
          setTenants([])
        }
      } catch (error) {
        console.error("Error fetching tenants:", error)
        toast.error("Failed to load tenants")
        setTenants([])
      } finally {
        setLoading(false)
      }
    }

    fetchTenants()
  }, [])

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.tenants.create(formData)
      if (response.success && response.data) {
        toast.success(`Tenant ${formData.name} created successfully`)
        setTenants([...tenants, response.data])
        setFormData({ name: "", email: "" })
        setShowForm(false)
      } else {
        toast.error(response.error || "Failed to create tenant")
      }
    } catch (error) {
      console.error("Error creating tenant:", error)
      toast.error("Failed to create tenant")
    }
  }

  const handleDeleteTenant = async (id: string) => {
    try {
      const response = await api.tenants.delete(id)
      if (response.success) {
        toast.success("Tenant deleted successfully")
        setTenants(tenants.filter((t) => t.id !== id))
      } else {
        toast.error(response.error || "Failed to delete tenant")
      }
    } catch (error) {
      console.error("Error deleting tenant:", error)
      toast.error("Failed to delete tenant")
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tenants...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tenant Management</h1>
          <p className="text-muted-foreground mt-2">Create and manage client tenants</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Tenant
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg border border-border p-6">
          <form onSubmit={handleCreateTenant} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tenant Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Acme Corporation"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create Tenant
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
        {tenants.map((tenant) => (
          <div
            key={tenant.id}
            className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold">{tenant.name}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      tenant.status === "active" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {tenant.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{tenant.email}</p>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Domains</p>
                    <p className="font-semibold">{tenant.domainCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Documents</p>
                    <p className="font-semibold">{(tenant.documentsIndexed / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-semibold">{tenant.createdAt}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteTenant(tenant.id)}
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
