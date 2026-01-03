"use client"

import { useState, useEffect } from "react"
import { Clock, AlertCircle, CheckCircle, Loader2 } from "lucide-react"
import { api } from "../lib/api-client"

interface Activity {
  id: string
  action: string
  entityType: string
  entityName: string | null
  status: 'success' | 'pending' | 'error'
  timeAgo: string
}

interface RecentActivityProps {
  limit?: number
  showHeader?: boolean
  className?: string
}

export default function RecentActivity({ limit = 5, showHeader = true, className = "" }: RecentActivityProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true)
        const response = await api.activities.list(limit)
        
        if (response.success && response.data) {
          setActivities(response.data)
        } else {
          console.error("Failed to load activities:", response.error)
          // Fallback to empty array
          setActivities([])
        }
      } catch (error) {
        console.error("Error fetching activities:", error)
        setActivities([])
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [limit])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-400" />
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-400" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-500/20 text-green-400"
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
      <div className={`flex items-center justify-center py-8 ${className}`}>
        <div className="flex flex-col items-center">
          <Loader2 className="w-6 h-6 text-primary animate-spin mb-2" />
          <p className="text-sm text-muted-foreground">Loading activities...</p>
        </div>
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center py-8 ${className}`}>
        <Clock className="w-8 h-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No recent activities found</p>
        <button 
          onClick={async () => {
            try {
              setLoading(true)
              await api.activities.addSample()
              const response = await api.activities.list(limit)
              if (response.success && response.data) {
                setActivities(response.data)
              }
            } catch (error) {
              console.error("Error adding sample activities:", error)
            } finally {
              setLoading(false)
            }
          }}
          className="mt-4 text-xs px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-md transition-colors"
        >
          Add sample activities
        </button>
      </div>
    )
  }

  return (
    <div className={className}>
      {showHeader && <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>}
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getStatusIcon(activity.status)}</div>
              <div>
                <p className="text-sm font-medium">{activity.action}</p>
                {activity.entityName && (
                  <p className="text-xs text-muted-foreground">
                    {activity.entityType}: {activity.entityName}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">{activity.timeAgo}</p>
              </div>
            </div>
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(activity.status)}`}
            >
              {activity.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
