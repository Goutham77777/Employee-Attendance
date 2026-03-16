"use client"

import { Users, UserCheck, UserMinus, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AttendanceStats } from "@/lib/types"

interface StatsGridProps {
  stats: AttendanceStats
}

export function StatsGrid({ stats }: StatsGridProps) {
  const items = [
    {
      title: "Total Employees",
      value: stats.totalEmployees,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: "Active records in system"
    },
    {
      title: "Present Today",
      value: stats.presentToday,
      icon: UserCheck,
      color: "text-green-600",
      bg: "bg-green-50",
      description: "Marked check-in"
    },
    {
      title: "Absent Today",
      value: stats.absentToday,
      icon: UserMinus,
      color: "text-red-600",
      bg: "bg-red-50",
      description: "No check-in recorded"
    },
    {
      title: "Avg. Work Hours",
      value: `${stats.avgWorkingHours}h`,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      description: "Current week average"
    }
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.title} className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500">
              {item.title}
            </CardTitle>
            <div className={`${item.bg} p-2 rounded-lg`}>
              <item.icon className={`h-4 w-4 ${item.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {item.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}