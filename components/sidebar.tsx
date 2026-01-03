"use client"

import { Settings, Globe, Zap, TrendingUp, Grid3x3, LogOut, User, BarChart3, Link, Users, Key, Search } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { User as UserType } from "@/lib/auth-context"

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: any) => void
  user: UserType | null
}

export default function Sidebar({ activeTab, onTabChange, user }: SidebarProps) {
  const { logout, isLoading } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push("/login")
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Grid3x3 },
    { id: "tenants", label: "Tenants", icon: Settings },
    { id: "domains", label: "Domains", icon: Globe },
    { id: "crawling", label: "Crawling", icon: Zap },
    { id: "search", label: "Search", icon: Search },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "domain-analytics", label: "Domain Analytics", icon: BarChart3 },
    { id: "url-management", label: "URL Management", icon: Link },
    { id: "users", label: "User Management", icon: Users },
    { id: "api-keys", label: "API Keys", icon: Key },
  ]

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-primary">SearchHub</h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">Admin Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="text-xs text-sidebar-foreground/60">
          <p>v1.0.0</p>
        </div>

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start text-left font-normal text-xs text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <User className="w-3 h-3 mr-2 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="truncate text-sidebar-foreground/60">{user.email}</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem disabled className="cursor-default">
                <div className="flex flex-col">
                  <p className="text-xs font-medium">{user.name}</p>
                  <p className="text-xs text-foreground/60">{user.email}</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} disabled={isLoading} className="text-red-600">
                <LogOut className="w-3 h-3 mr-2" />
                {isLoading ? "Logging out..." : "Logout"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </aside>
  )
}
