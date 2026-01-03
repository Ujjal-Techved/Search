import type { ReactNode } from "react"
import { TrendingUp } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  icon: ReactNode
  trend: string
}

export default function StatCard({ title, value, icon, trend }: StatCardProps) {
  return (
    <div className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <div className="text-primary">{icon}</div>
      </div>
      <div className="space-y-2">
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          {trend}
        </p>
      </div>
    </div>
  )
}
