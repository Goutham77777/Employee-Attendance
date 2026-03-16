"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataService } from "@/lib/data-service"
import { Employee, AttendanceRecord } from "@/lib/types"
import { BarChart3, PieChart, FileText, Download, Filter, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Pie, PieChart as RePieChart, Cell, Legend as ReLegend } from "recharts"

export default function ReportsPage() {
  const [month, setMonth] = useState("May")
  const [employees, setEmployees] = useState<Employee[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      const [empData, attData] = await Promise.all([
        DataService.getEmployees(),
        DataService.getAllAttendance()
      ])
      
      if (isMounted) {
        setEmployees(empData)
        setAttendance(attData)
        setLoading(false)
      }
    }
    
    fetchData()
    
    // Poll for changes constantly in case they marked attendance on another tab/page
    const intervalId = setInterval(fetchData, 3000)
    
    return () => {
      isMounted = false;
      clearInterval(intervalId)
    }
  }, [])

  // Dynamic Calculation Logic
  const calculateEmployeeStats = (emp: Employee) => {
    const empRecords = attendance.filter(r => r.employeeId === emp.id)
    
    // Calculate total actual working days since they joined (excluding weekends)
    const joinDate = new Date(emp.joiningDate)
    const today = new Date()
    let workDays = 0
    let current = new Date(joinDate)
    
    while (current <= today) {
      const dayOfWeek = current.getDay()
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Skip Sunday(0) and Saturday(6)
        workDays++
      }
      current.setDate(current.getDate() + 1)
    }

    // Sometimes people have mock records or duplicate checks that inflate past working days.
    // Total days should be ONLY the actual working days elapsed since joining — not inflated by record counts.
    const presentCount = empRecords.filter(r => r.status === 'present').length
    const totalDays = Math.max(1, workDays)  // Purely date-based, never inflated by record count
    
    const trueAbsent = empRecords.filter(r => r.status === 'absent').length
    // "absentCount" is the records where they are explicitly marked absent, 
    // PLUS any days where they have zero record at all
    const absentCount = trueAbsent + Math.max(0, totalDays - empRecords.length)
    
    // Cap rate at max 100% just in case of weird math anomalies
    const rawRate = (presentCount / totalDays) * 100
    const rate = Math.min(100, Math.round(rawRate))
    
    return { totalDays, presentCount, absentCount, rate }
  }

  const calculateDepartmentStats = () => {
    const deptMap = new Map<string, { present: number, total: number }>()

    employees.forEach(emp => {
      const stats = calculateEmployeeStats(emp)
      const current = deptMap.get(emp.department) || { present: 0, total: 0 }
      deptMap.set(emp.department, {
        present: current.present + stats.presentCount,
        total: current.total + stats.totalDays
      })
    })

    const colors = [
      "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", 
      "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-1))"
    ]

    return Array.from(deptMap.entries()).map(([name, data], i) => ({
      name,
      value: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
      fill: colors[i % colors.length]
    })).filter(d => d.value > 0) // Only show departments with data
  }

  const deptData = calculateDepartmentStats()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Reports</h1>
          <p className="text-muted-foreground mt-1">Detailed analysis and monthly trends.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10">
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-[140px] h-10 bg-white">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              {["January", "February", "March", "April", "May", "June"].map(m => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg data-[state=active]:shadow-sm">Overview</TabsTrigger>
          <TabsTrigger value="department" className="rounded-lg data-[state=active]:shadow-sm">Department Analysis</TabsTrigger>
          <TabsTrigger value="employees" className="rounded-lg data-[state=active]:shadow-sm">Employee History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-none shadow-sm md:col-span-2">
              <CardHeader>
                <CardTitle>Monthly Attendance Rate</CardTitle>
                <CardDescription>Department-wise average for {month}</CardDescription>
              </CardHeader>
              <CardContent>
                {deptData.length > 0 ? (
                  <ChartContainer 
                    config={{ 
                      value: { label: "Attendance %", color: "hsl(var(--primary))" } 
                    }} 
                    className="h-[300px]"
                  >
                    <RePieChart>
                      <Pie
                        data={deptData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        label
                      >
                        {deptData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ReLegend />
                    </RePieChart>
                  </ChartContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No attendance data to display yet.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm h-full">
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
                <CardDescription>Key takeaways for this period</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-8 w-8 rounded bg-green-100 flex items-center justify-center shrink-0">
                    <BarChart3 className="h-4 w-4 text-green-700" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Highest Attendance</p>
                    <p className="text-xs text-muted-foreground">
                      {deptData.length > 0 
                        ? `${[...deptData].sort((a,b) => b.value - a.value)[0].name} department leads with ${[...deptData].sort((a,b) => b.value - a.value)[0].value}% rate.`
                        : "Waiting for data..."}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-8 w-8 rounded bg-blue-100 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-blue-700" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Total Workdays</p>
                    <p className="text-xs text-muted-foreground">22 official working days expected this month.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="h-8 w-8 rounded bg-orange-100 flex items-center justify-center shrink-0">
                    <PieChart className="h-4 w-4 text-orange-700" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Active Employees</p>
                    <p className="text-xs text-muted-foreground">{employees.length} employees currently recorded in the system.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="department">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Department Metrics</CardTitle>
              <CardDescription>Comparison across organizational units</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-slate-100 overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-semibold">Department</TableHead>
                      <TableHead className="font-semibold">Avg. Present Rate</TableHead>
                      <TableHead className="font-semibold">Avg. Work Hours</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deptData.length > 0 ? deptData.map((d) => (
                      <TableRow key={d.name}>
                        <TableCell className="font-medium">{d.name}</TableCell>
                        <TableCell>{d.value}%</TableCell>
                        <TableCell>8.2h</TableCell>
                        <TableCell>
                          <Badge variant={d.value > 80 ? "outline" : "destructive"} className={d.value > 80 ? "border-green-200 text-green-700 bg-green-50" : ""}>
                            {d.value > 80 ? "Stable" : "Critical"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">No data available</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="employees">
           <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Detailed History</CardTitle>
                  <CardDescription>Individual tracking logs for {month}</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-primary">
                  <Filter className="h-4 w-4 mr-2" /> Advanced Filters
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="rounded-xl border border-slate-100 overflow-hidden">
                  <Table>
                     <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead className="font-semibold">Employee</TableHead>
                          <TableHead className="font-semibold">Total Days</TableHead>
                          <TableHead className="font-semibold">Present</TableHead>
                          <TableHead className="font-semibold">Absent</TableHead>
                          <TableHead className="font-semibold">Percentage</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                       {employees.map((emp) => {
                         const stats = calculateEmployeeStats(emp)

                         return (
                           <TableRow key={emp.id} className="hover:bg-slate-50/50">
                             <TableCell className="font-medium">
                              <div className="flex flex-col">
                                <span>{emp.name}</span>
                                <span className="text-[10px] text-muted-foreground font-normal">{emp.role}</span>
                              </div>
                             </TableCell>
                             <TableCell>{stats.totalDays}</TableCell>
                             <TableCell className="text-green-600 font-medium">{stats.presentCount}</TableCell>
                             <TableCell className="text-red-600 font-medium">{stats.absentCount}</TableCell>
                             <TableCell>
                               <Badge variant={stats.rate < 75 ? "destructive" : "secondary"} className={stats.rate >= 75 ? "bg-slate-100" : ""}>
                                 {stats.rate}%
                               </Badge>
                             </TableCell>
                           </TableRow>
                         );
                       })}
                       {employees.length === 0 && (
                         <TableRow>
                           <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No employees found in the system</TableCell>
                         </TableRow>
                       )}
                     </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
