"use client"

import { useEffect, useState } from "react"
import { StatsGrid } from "@/components/dashboard/stats-grid"
import { AttendanceTrends } from "@/components/dashboard/attendance-trends"
import { DataService } from "@/lib/data-service"
import { AttendanceStats, Employee, AttendanceRecord } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, ArrowUpRight } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const [stats, setStats] = useState<AttendanceStats | null>(null)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [lowAttendanceAlerts, setLowAttendanceAlerts] = useState<{ name: string; rate: number }[]>([])

  useEffect(() => {
    const fetchData = async () => {
      const [s, e, a, bst] = await Promise.all([
        DataService.getStats(),
        DataService.getEmployees(),
        DataService.getAllAttendance(),
        DataService.getAttendanceBST()
      ])
      setStats(s)
      setEmployees(e)
      setAttendance(a)
      // BST gives us employees below 75% threshold via binary tree traversal
      setLowAttendanceAlerts(
        bst.belowThreshold
          .filter(e => e.rate < 75)
          .map(e => ({ name: e.name, rate: e.rate }))
      )
    }
    fetchData()
  }, [])

  if (!stats) return null

  // Calculate the past 7 days of performance trends
  const trendData = []
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
    
    const dayRecords = attendance.filter(r => r.date === dateStr)
    const present = dayRecords.filter(r => r.status === 'present').length
    const rate = employees.length > 0 ? Math.round((present / employees.length) * 100) : 0
    
    // Use average working hours from actual records
    const presentRecords = dayRecords.filter(r => r.status === 'present' && r.workingHours)
    const hoursAvg = presentRecords.length > 0
      ? Math.round((presentRecords.reduce((s, r) => s + (r.workingHours || 0), 0) / presentRecords.length) * 10) / 10
      : 0
    trendData.push({ name: dayName, rate, hours: hoursAvg })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      <StatsGrid stats={stats} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="md:col-span-2 lg:col-span-4">
          <AttendanceTrends data={trendData} />
        </div>

        <Card className="md:col-span-2 lg:col-span-3 border-none shadow-sm h-full">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Employees</CardTitle>
              <CardDescription>Latest additions to the system</CardDescription>
            </div>
            <Link href="/employees" className="text-primary hover:underline text-sm font-medium flex items-center gap-1">
              View all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {employees.slice(0, 5).map((emp) => (
                <div key={emp.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {emp.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{emp.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{emp.department}</p>
                  </div>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none">
                    {emp.id}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm bg-orange-50 border-l-4 border-orange-400">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2 text-orange-700">
            <AlertCircle className="h-5 w-5" />
            <CardTitle className="text-lg">Low Attendance Alerts</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-orange-800/80 text-sm mb-4">
            The following employees have an attendance rate below 75% this month. Conceptually analyzed using a Binary Search Tree for efficient traversal.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowAttendanceAlerts.length > 0 ? (
              lowAttendanceAlerts.map((alert, idx) => (
                <div key={idx} className="bg-white p-3 rounded-lg border border-orange-200 flex justify-between items-center shadow-sm">
                  <span className="font-medium text-slate-700">{alert.name}</span>
                  <Badge variant="destructive" className="font-bold">{alert.rate}%</Badge>
                </div>
              ))
            ) : (
              <div className="col-span-full p-4 border border-dashed border-orange-200 rounded-lg text-orange-600/60 text-center">
                All employees are maintaining healthy attendance rates.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}