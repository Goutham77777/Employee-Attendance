"use client"

import { useState, useEffect, useMemo } from "react"
import { DataService } from "@/lib/data-service"
import { Employee, AttendanceRecord } from "@/lib/types"
import { DEPARTMENTS } from "@/lib/mock-data"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Search, Clock, RotateCcw, Filter, LogIn, LogOut, Loader2, CalendarIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

export default function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loadingAttendance, setLoadingAttendance] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDept, setSelectedDept] = useState<string>("all")
  const [isProcessing, setIsProcessing] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const { toast } = useToast()

  const selectedDateStr = useMemo(
    () => selectedDate.toISOString().split('T')[0],
    [selectedDate]
  )

  const isToday = useMemo(
    () => selectedDateStr === new Date().toISOString().split('T')[0],
    [selectedDateStr]
  )

  const fetchAttendance = async () => {
    const allRecords = await DataService.getAllAttendance()
    setAttendance(allRecords.filter(r => r.date === selectedDateStr))
  }

  useEffect(() => {
    const init = async () => {
      setEmployees(await DataService.getEmployees())
      await fetchAttendance()
      setLoadingAttendance(false)
    }
    init()
    
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 60000)
    
    return () => clearInterval(timer)
  }, [])

  // Re-fetch when date changes
  useEffect(() => {
    fetchAttendance()
  }, [selectedDateStr])

  const getRecord = (id: string) => attendance.find(a => a.employeeId === id)

  const handleCheckIn = async (empId: string) => {
    setIsProcessing(empId)
    await DataService.markCheckIn(empId, selectedDateStr)
    await fetchAttendance()
    setIsProcessing(null)
    toast({ title: "✅ Check-in recorded", description: `Date: ${format(selectedDate, "PPP")}` })
  }

  const handleCheckOut = async (empId: string) => {
    setIsProcessing(empId)
    try {
      const hours = await DataService.markCheckOut(empId)
      await fetchAttendance()
      setIsProcessing(null)
      toast({ title: "🕐 Check-out recorded", description: `Working hours: ${hours.toFixed(2)}h` })
    } catch {
      setIsProcessing(null)
      toast({ title: "Error", description: "Employee must check in first.", variant: "destructive" })
    }
  }

  const handleMarkAbsent = async (empId: string) => {
    setIsProcessing(empId)
    await DataService.markAbsent(empId, selectedDateStr)
    await fetchAttendance()
    setIsProcessing(null)
    toast({ title: "Marked Absent", variant: "destructive" })
  }

  const handleUndo = async (empId: string) => {
    setIsProcessing(empId)
    await DataService.undoLastAction(empId)
    await fetchAttendance()
    setIsProcessing(null)
    toast({ title: "Action Reverted" })
  }

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === "all" || emp.department === selectedDept;
    return matchesSearch && matchesDept;
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Daily Attendance</h1>
          <p className="text-muted-foreground mt-1">Mark check-in and check-out for each employee.</p>
        </div>
        <div className="flex gap-2 items-center">
          {/* Date Picker */}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[200px] justify-start text-left font-normal h-10",
                  !isToday && "border-primary text-primary bg-primary/5"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {isToday ? "Today" : format(selectedDate, "dd MMM yyyy")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date)
                    setCalendarOpen(false)
                  }
                }}
                disabled={(date) => date > new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-4 rounded-lg border h-10">
            <Clock className="h-4 w-4 text-primary" />
            <span className="font-mono text-sm font-semibold">
              {currentTime || "--:--"}
            </span>
          </div>
        </div>
      </div>

      {/* Date Banner if marking for a past date */}
      {!isToday && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 flex items-center gap-2 text-amber-800 text-sm">
          <CalendarIcon className="h-4 w-4" />
          Marking attendance for <strong>{format(selectedDate, "EEEE, dd MMMM yyyy")}</strong>. 
          <button onClick={() => setSelectedDate(new Date())} className="underline ml-1 hover:text-amber-600">Back to Today</button>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle>Staff List</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search name, role..." 
                      className="pl-9 bg-slate-50 h-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={selectedDept} onValueChange={setSelectedDept}>
                    <SelectTrigger className="w-full md:w-44 h-9 bg-slate-50">
                      <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="All Depts" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {DEPARTMENTS.map(d => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingAttendance ? (
                <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
              ) : (
                <div className="space-y-2">
                  {filteredEmployees.map((emp) => {
                    const record = getRecord(emp.id)
                    const loading = isProcessing === emp.id
                    const hasCheckedIn = !!record?.checkIn
                    const hasCheckedOut = !!record?.checkOut
                    const isAbsent = record?.status === 'absent'

                    return (
                      <div 
                        key={emp.id} 
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                          hasCheckedOut ? "bg-blue-50/50 border-blue-200" :
                          hasCheckedIn ? "bg-green-50/50 border-green-200" : 
                          isAbsent ? "bg-red-50/50 border-red-200" :
                          "bg-white border-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className={`h-10 w-10 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                            hasCheckedOut ? "bg-blue-100 text-blue-700" :
                            hasCheckedIn ? "bg-green-100 text-green-700" : 
                            isAbsent ? "bg-red-100 text-red-700" :
                            "bg-slate-100 text-slate-500"
                          }`}>
                            {emp.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">{emp.name}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{emp.role}</p>
                            {record?.checkIn && (
                              <p className="text-[10px] font-mono text-primary">
                                In: {new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                {record.checkOut && ` | Out: ${new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                                {record.workingHours !== undefined && ` | ${record.workingHours}h`}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0 ml-2">
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          ) : (
                            <>
                              {!hasCheckedIn && !isAbsent && (
                                <Button
                                  size="sm" variant="outline"
                                  onClick={() => handleMarkAbsent(emp.id)}
                                  className="h-8 px-2 text-xs text-red-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50"
                                >
                                  Absent
                                </Button>
                              )}
                              {!hasCheckedIn && !isAbsent && (
                                <Button size="sm" onClick={() => handleCheckIn(emp.id)} className="h-8 px-3 text-xs bg-primary gap-1">
                                  <LogIn className="h-3 w-3" /> Check In
                                </Button>
                              )}
                              {hasCheckedIn && !hasCheckedOut && (
                                <Button size="sm" onClick={() => handleCheckOut(emp.id)} className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 gap-1">
                                  <LogOut className="h-3 w-3" /> Check Out
                                </Button>
                              )}
                              {hasCheckedOut && (
                                <Badge className="bg-blue-600 text-xs">{record?.workingHours?.toFixed(1)}h worked</Badge>
                              )}
                              {isAbsent && !hasCheckedIn && (
                                <Badge className="bg-red-600 text-xs">Absent</Badge>
                              )}
                              {hasCheckedIn && !hasCheckedOut && (
                                <Badge className="bg-green-600 text-xs">Checked In</Badge>
                              )}
                              {record && (
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 ml-1" onClick={() => handleUndo(emp.id)}>
                                  <RotateCcw className="h-3 w-3" />
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm h-fit">
          <CardHeader>
            <CardTitle>Activity Log</CardTitle>
            <CardDescription>
              {isToday ? "Today's check-in records" : `Records for ${format(selectedDate, "dd MMM")}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attendance.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-xl">
                  <Clock className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p className="text-xs">No records for {isToday ? "today" : format(selectedDate, "dd MMM")}</p>
                </div>
              ) : (
                [...attendance].reverse().map((record) => {
                  const emp = employees.find(e => e.id === record.employeeId)
                  return (
                    <div key={record.id} className="flex gap-3 items-start p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                        record.checkOut ? 'bg-blue-500' :
                        record.status === 'present' ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">
                          {emp?.name || 'Unknown'} 
                          <span className="text-[10px] font-normal text-muted-foreground ml-1">
                            ({record.checkOut ? `${record.workingHours?.toFixed(1)}h` : record.status})
                          </span>
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">{emp?.role}</p>
                        {record.checkIn && (
                          <p className="text-[10px] font-mono mt-1 text-primary">
                            {new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {record.checkOut ? ` → ${new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ' → working...'}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
