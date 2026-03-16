"use client"

import { Bar, ComposedChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface TrendData {
  name: string;
  rate: number;
  hours: number;
}

interface AttendanceTrendsProps {
  data?: TrendData[];
}

export function AttendanceTrends({ data = [] }: AttendanceTrendsProps) {
  return (
    <Card className="col-span-4 border-none shadow-sm">
      <CardHeader>
        <CardTitle>Performance Trends</CardTitle>
        <CardDescription>
          Daily attendance rate vs. average working hours for the last 7 days
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        {data.length > 0 ? (
          <ChartContainer
            config={{
              rate: { label: "Attendance Rate (%)", color: "hsl(var(--primary))" },
              hours: { label: "Avg. Hours", color: "hsl(var(--accent))" },
            }}
            className="h-[300px] w-full"
          >
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                yAxisId="left"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
                domain={[0, 100]}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}h`}
                domain={[0, 12]}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                yAxisId="left"
                dataKey="rate"
                fill="var(--color-rate)"
                radius={[4, 4, 0, 0]}
                barSize={32}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="hours"
                stroke="var(--color-hours)"
                strokeWidth={3}
                dot={{ r: 4, fill: "var(--color-hours)", strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </ComposedChart>
          </ChartContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl m-4">
            No attendance data available for the last 7 days.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
