"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import Sidebar from "@/components/sidebar"
import Dashboard from "@/components/dashboard"
import TenantManagement from "@/components/tenant-management"
import DomainConfig from "@/components/domain-config"
import CrawlingControls from "@/components/crawling-controls"
import SearchPage from "@/components/search-page"
import SearchAnalytics from "@/components/search-analytics"
import DomainAnalytics from "@/components/domain-analytics"
import URLManagement from "@/components/url-management"
import UserManagement from "@/components/user-management"
import APIManagement from "@/components/api-management"

type Tab =
  | "dashboard"
  | "tenants"
  | "domains"
  | "crawling"
  | "search"
  | "analytics"
  | "domain-analytics"
  | "url-management"
  | "users"
  | "api-keys"

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard")
  const { user } = useAuth()

  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} user={user} />
      <main className="flex-1 overflow-auto">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "tenants" && <TenantManagement />}
        {activeTab === "domains" && <DomainConfig />}
        {activeTab === "crawling" && <CrawlingControls />}
        {activeTab === "search" && <SearchPage />}
        {activeTab === "analytics" && <SearchAnalytics />}
        {activeTab === "domain-analytics" && <DomainAnalytics />}
        {activeTab === "url-management" && <URLManagement />}
        {activeTab === "users" && <UserManagement />}
        {activeTab === "api-keys" && <APIManagement />}
      </main>
    </div>
  )
}
