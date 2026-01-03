"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Plus, Trash2, Mail, UserIcon, Building2 } from "lucide-react"
import { toast } from "sonner"
import { api } from "../lib/api-client"

interface AdminUser {
  id: string
  name: string
  email: string
  role: "admin" | "editor" | "viewer"
  level: "admin" | "domain"
  assignedDomain?: string
  status: "active" | "inactive"
  lastLogin: string
  createdAt: string
}

interface Domain {
  id: string
  name: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState<"admin" | "domain">("admin")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "editor",
    level: "admin" as "admin" | "domain",
    assignedDomain: "",
  })

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = await api.users.list()
        if (response.success && response.data) {
          setUsers(response.data)
        } else {
          toast.error("Failed to fetch users")
          setUsers([])
        }
        
        // For now, still use dummy domains until we implement domain API
        setDomains([
          { id: "1", name: "techblog.com" },
          { id: "2", name: "news.com" },
          { id: "3", name: "sciencedaily.com" },
        ])
      } catch (error) {
        console.error("Error fetching users:", error)
        toast.error("Failed to load users")
        setUsers([])
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Add a password field for the new user
      const password = `Password${Math.floor(Math.random() * 10000)}`
      
      const response = await api.users.create({
        ...formData,
        password,
        role: formData.role as "admin" | "editor" | "viewer",
        level: formData.level,
        assignedDomain: formData.assignedDomain || null
      })
      
      if (response.success && response.data) {
        toast.success(`User ${formData.name} created successfully`)
        toast.info(`Generated password: ${password} (shown only once)`)
        setUsers([...users, response.data])
        setFormData({ name: "", email: "", role: "editor", level: "admin", assignedDomain: "" })
        setShowForm(false)
      } else {
        toast.error(response.error || "Failed to create user")
      }
    } catch (error) {
      console.error("Error creating user:", error)
      toast.error("Failed to create user")
    }
  }

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await api.users.delete(id)
      if (response.success) {
        toast.success("User deleted successfully")
        setUsers(users.filter((u) => u.id !== id))
      } else {
        toast.error(response.error || "Failed to delete user")
      }
    } catch (error) {
      console.error("Error deleting user:", error)
      toast.error("Failed to delete user")
    }
  }

  const filteredUsers = users.filter((u) => u.level === activeTab)

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500/20 text-red-400"
      case "editor":
        return "bg-blue-500/20 text-blue-400"
      case "viewer":
        return "bg-gray-500/20 text-gray-400"
      default:
        return ""
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-2">Manage admin panel users and permissions</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveTab("admin")}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "admin"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Admin Level Users
        </button>
        <button
          onClick={() => setActiveTab("domain")}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "domain"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Domain Level Users
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg border border-border p-6">
          <form onSubmit={handleAddUser} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                required
                placeholder="John Doe"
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
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">User Level</label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value as "admin" | "domain" })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="admin">Admin (System-wide Access)</option>
                <option value="domain">Domain (Domain-specific Access)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="viewer">Viewer (Read-only)</option>
                <option value="editor">Editor (Read/Write)</option>
                {formData.level === "admin" && <option value="admin">Admin (Full Access)</option>}
              </select>
            </div>
            {formData.level === "domain" && (
              <div>
                <label className="block text-sm font-medium mb-2">Assigned Domain</label>
                <select
                  value={formData.assignedDomain}
                  onChange={(e) => setFormData({ ...formData, assignedDomain: e.target.value })}
                  required={formData.level === "domain"}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select a domain...</option>
                  {domains.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Add User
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
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <UserIcon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{user.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm mt-3 ml-13">
                  <div>
                    <p className="text-muted-foreground text-xs">Level</p>
                    <p className="font-medium text-foreground capitalize mt-1 flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {user.level}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Role</p>
                    <p
                      className={`inline-block px-2 py-1 rounded text-xs font-medium mt-1 ${getRoleColor(user.role)} capitalize`}
                    >
                      {user.role}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <p className="font-medium text-foreground capitalize mt-1">{user.status}</p>
                  </div>
                  {user.assignedDomain && (
                    <div>
                      <p className="text-muted-foreground text-xs">Domain</p>
                      <p className="font-medium text-foreground mt-1">{user.assignedDomain}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground text-xs">Last Login</p>
                    <p className="font-medium text-foreground">{user.lastLogin}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDeleteUser(user.id)}
                className="p-2 hover:bg-destructive/20 rounded-lg transition-colors text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No {activeTab}-level users yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
