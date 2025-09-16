import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

interface PieChartData {
  name: string;
  value: number;
  color: string;
}

interface BarChartData {
  subject: string;
  percentage: number;
  present: number;
  total: number;
}

interface LineChartData {
  date: string;
  percentage: number;
  present: number;
  total: number;
}

interface AttendanceChartsProps {
  pieData?: PieChartData[];
  barData?: BarChartData[];
  lineData?: LineChartData[];
  title?: string;
  showPieChart?: boolean;
  showBarChart?: boolean;
  showLineChart?: boolean;
}

const COLORS = {
  present: '#22c55e',
  absent: '#ef4444',
  late: '#f59e0b'
};

export function AttendanceCharts({ 
  pieData, 
  barData, 
  lineData, 
  title = "Attendance Analytics",
  showPieChart = true,
  showBarChart = true,
  showLineChart = true
}: AttendanceChartsProps) {
  const defaultPieData: PieChartData[] = [
    { name: 'Present', value: 75, color: COLORS.present },
    { name: 'Absent', value: 20, color: COLORS.absent },
    { name: 'Late', value: 5, color: COLORS.late }
  ];

  const defaultBarData: BarChartData[] = [
    { subject: 'Math', percentage: 85, present: 17, total: 20 },
    { subject: 'Physics', percentage: 78, present: 14, total: 18 },
    { subject: 'Chemistry', percentage: 92, present: 23, total: 25 },
    { subject: 'English', percentage: 88, present: 22, total: 25 }
  ];

  const defaultLineData: LineChartData[] = [
    { date: 'Mon', percentage: 85, present: 5, total: 6 },
    { date: 'Tue', percentage: 90, present: 6, total: 6 },
    { date: 'Wed', percentage: 75, present: 4, total: 5 },
    { date: 'Thu', percentage: 95, present: 6, total: 6 },
    { date: 'Fri', percentage: 80, present: 4, total: 5 }
  ];

  const pieChartData = pieData || defaultPieData;
  const barChartData = barData || defaultBarData;
  const lineChartData = lineData || defaultLineData;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name === 'percentage' && '%'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {title && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold">{title}</h2>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {showPieChart && (
          <Card>
            <CardHeader>
              <CardTitle>Overall Attendance Distribution</CardTitle>
              <CardDescription>Breakdown of attendance status</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {showBarChart && (
          <Card>
            <CardHeader>
              <CardTitle>Subject-wise Attendance</CardTitle>
              <CardDescription>Attendance percentage by subject</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="subject" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="percentage" fill={COLORS.present} name="Attendance %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {showLineChart && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Attendance Trend</CardTitle>
            <CardDescription>Daily attendance percentage over the week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="percentage" 
                  stroke={COLORS.present} 
                  strokeWidth={3}
                  name="Attendance %"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}