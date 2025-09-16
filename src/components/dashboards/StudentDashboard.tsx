import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { AttendanceCharts } from '../charts/AttendanceCharts';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Calendar, 
  BookOpen, 
  TrendingUp, 
  Award,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { 
  mockSubjects, 
  calculateAttendanceStats,
  getWeeklyAttendanceData,
  mockAttendanceRecords
} from '../../lib/mockData';
import { User } from '../../types';

interface StudentDashboardProps {
  currentUser: User;
  activeSection: string;
}

export function StudentDashboard({ currentUser, activeSection }: StudentDashboardProps) {
  const studentStats = calculateAttendanceStats(currentUser.id);
  const weeklyData = getWeeklyAttendanceData(currentUser.id);
  
  // Get subjects for the student's department
  const departmentSubjects = mockSubjects.filter(s => 
    studentStats.subjectWise.some(sw => sw.subjectId === s.id)
  );

  const stats = {
    totalClasses: studentStats.totalClasses,
    attendedClasses: studentStats.attendedClasses,
    overallPercentage: studentStats.percentage,
    totalSubjects: departmentSubjects.length
  };

  // Get recent attendance (last 7 days)
  const getRecentAttendance = () => {
    const recentRecords = mockAttendanceRecords
      .filter(record => record.studentId === currentUser.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return recentRecords.map(record => {
      const subject = mockSubjects.find(s => s.id === record.subjectId);
      return {
        ...record,
        subjectName: subject?.name || 'Unknown Subject',
        subjectCode: subject?.code || 'N/A'
      };
    });
  };

  const recentAttendance = getRecentAttendance();

  const getAttendanceStatus = (percentage: number) => {
    if (percentage >= 90) return { status: 'Excellent', color: 'bg-green-500', variant: 'default' as const };
    if (percentage >= 75) return { status: 'Good', color: 'bg-blue-500', variant: 'secondary' as const };
    if (percentage >= 60) return { status: 'Average', color: 'bg-yellow-500', variant: 'outline' as const };
    return { status: 'Low', color: 'bg-red-500', variant: 'destructive' as const };
  };

  const overallStatus = getAttendanceStatus(stats.overallPercentage);

  // Prepare chart data
  const pieData = [
    { name: 'Present', value: Math.round(stats.overallPercentage), color: '#22c55e' },
    { name: 'Absent', value: Math.round(100 - stats.overallPercentage), color: '#ef4444' }
  ];

  const barData = studentStats.subjectWise.map(subject => ({
    subject: mockSubjects.find(s => s.id === subject.subjectId)?.code || subject.subjectName,
    percentage: Math.round(subject.percentage),
    present: subject.attendedClasses,
    total: subject.totalClasses
  }));

  if (activeSection === 'dashboard') {
    return (
      <div className="p-6 space-y-6">
        {/* Student Profile Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={currentUser.profileImage} />
                <AvatarFallback className="text-lg">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl">{currentUser.name}</CardTitle>
                <CardDescription className="text-base">{currentUser.email}</CardDescription>
                <Badge className={`mt-2 ${overallStatus.color} text-white`}>
                  {overallStatus.status} Attendance
                </Badge>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{Math.round(stats.overallPercentage)}%</div>
                <p className="text-sm text-muted-foreground">Overall Attendance</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalClasses}</div>
              <p className="text-xs text-muted-foreground">Across all subjects</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Classes Attended</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.attendedClasses}</div>
              <p className="text-xs text-muted-foreground">Present & Late</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subjects</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubjects}</div>
              <p className="text-xs text-muted-foreground">Enrolled courses</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {weeklyData.length > 0 ? Math.round(weeklyData[weeklyData.length - 1]?.percentage || 0) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Weekly average</p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Charts */}
        <AttendanceCharts
          title="My Attendance Analytics"
          pieData={pieData}
          barData={barData}
          lineData={weeklyData}
        />

        {/* Recent Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Attendance</CardTitle>
            <CardDescription>Your latest attendance records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAttendance.map(record => (
                <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{record.subjectCode}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{record.subjectName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      {new Date(record.date).toLocaleDateString()}
                    </span>
                    <Badge 
                      variant={
                        record.status === 'present' ? 'default' :
                        record.status === 'late' ? 'secondary' : 'destructive'
                      }
                    >
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </Badge>
                    {record.isManual && (
                      <Badge variant="outline" className="text-xs">Manual</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (activeSection === 'attendance') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">My Attendance Details</h2>
        </div>

        {/* Overall Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Overall Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{Math.round(stats.overallPercentage)}%</div>
                <Badge className={`${overallStatus.color} text-white`}>
                  {overallStatus.status}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Classes Attended</span>
                  <span>{stats.attendedClasses}/{stats.totalClasses}</span>
                </div>
                <Progress value={stats.overallPercentage} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attendance Goal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">75%</div>
                <p className="text-sm text-muted-foreground">Minimum Required</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress to Goal</span>
                  <span>{stats.overallPercentage >= 75 ? '✓' : Math.round((stats.overallPercentage / 75) * 100)}%</span>
                </div>
                <Progress value={Math.min((stats.overallPercentage / 75) * 100, 100)} className="h-2" />
              </div>
              {stats.overallPercentage < 75 && (
                <div className="flex items-center gap-2 text-sm text-yellow-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Attendance below requirement</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>This Week</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">
                  {weeklyData.length > 0 ? Math.round(weeklyData[weeklyData.length - 1]?.percentage || 0) : 0}%
                </div>
                <p className="text-sm text-muted-foreground">Weekly Average</p>
              </div>
              <div className="space-y-1">
                {weeklyData.slice(-5).map((day, index) => (
                  <div key={index} className="flex justify-between text-xs">
                    <span>{day.date}</span>
                    <span>{day.present}/{day.total}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Subject-wise Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Attendance</CardTitle>
            <CardDescription>Detailed breakdown by subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {studentStats.subjectWise.map(subject => {
                const subjectData = mockSubjects.find(s => s.id === subject.subjectId);
                const status = getAttendanceStatus(subject.percentage);
                
                return (
                  <div key={subject.subjectId} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium">{subject.subjectName}</h4>
                        <p className="text-sm text-muted-foreground">{subjectData?.code}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">{Math.round(subject.percentage)}%</div>
                        <Badge variant={status.variant} className="text-xs">
                          {status.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Attended: {subject.attendedClasses}/{subject.totalClasses}</span>
                        <span>Credits: {subjectData?.credits || 'N/A'}</span>
                      </div>
                      <Progress value={subject.percentage} className="h-2" />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Full Attendance Analytics */}
        <AttendanceCharts
          title=""
          pieData={pieData}
          barData={barData}
          lineData={weeklyData}
        />
      </div>
    );
  }

  if (activeSection === 'subjects') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">My Subjects</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departmentSubjects.map(subject => {
            const subjectStats = studentStats.subjectWise.find(s => s.subjectId === subject.id);
            const status = getAttendanceStatus(subjectStats?.percentage || 0);
            
            return (
              <Card key={subject.id}>
                <CardHeader>
                  <CardTitle>{subject.name}</CardTitle>
                  <CardDescription>
                    {subject.code} • {subject.credits} Credits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold mb-2">
                        {Math.round(subjectStats?.percentage || 0)}%
                      </div>
                      <Badge variant={status.variant}>
                        {status.status}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Classes Attended</span>
                        <span>{subjectStats?.attendedClasses || 0}/{subjectStats?.totalClasses || 0}</span>
                      </div>
                      <Progress value={subjectStats?.percentage || 0} className="h-2" />
                    </div>

                    {(subjectStats?.percentage || 0) < 75 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-yellow-700 text-sm">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Below 75% requirement</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Welcome, {currentUser.name}</CardTitle>
          <CardDescription>
            Track your attendance and academic progress.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Select a section from the sidebar to view your attendance details.</p>
        </CardContent>
      </Card>
    </div>
  );
}