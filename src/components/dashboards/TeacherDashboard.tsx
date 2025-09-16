import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Checkbox } from '../ui/checkbox';
import { AttendanceCharts } from '../charts/AttendanceCharts';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  UserCheck,
  Search,
  Save,
  Clock,
  AlertCircle
} from 'lucide-react';
import { User, AttendanceRecord, AttendanceStats } from '../../types';

interface TeacherDashboardProps {
  currentUser: User;
  activeSection: string;
  appData: any; // Will be properly typed based on useAppData return type
}

export function TeacherDashboard({ currentUser, activeSection, appData }: TeacherDashboardProps) {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualAttendance, setManualAttendance] = useState<{[key: string]: 'present' | 'absent' | 'late'}>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [studentStats, setStudentStats] = useState<{[key: string]: AttendanceStats}>({});

  // Get teacher's subjects
  const teacherSubjects = appData.getTeacherSubjects(currentUser.id);
  
  // Get students from teacher's department
  const departmentStudents = appData.getDepartmentUsers(currentUser.departmentId || '', 'student');

  useEffect(() => {
    // Load attendance stats for all students
    const loadStudentStats = async () => {
      const stats: {[key: string]: AttendanceStats} = {};
      for (const student of departmentStudents) {
        const studentStat = await appData.getUserAttendanceStats(student.id);
        if (studentStat) {
          stats[student.id] = studentStat;
        }
      }
      setStudentStats(stats);
    };

    if (departmentStudents.length > 0) {
      loadStudentStats();
    }
  }, [departmentStudents, appData]);

  const stats = {
    totalSubjects: teacherSubjects.length,
    totalStudents: departmentStudents.length,
    classesToday: teacherSubjects.length, // Simplified - assume 1 class per subject per day
    averageAttendance: 0
  };

  // Calculate average attendance for teacher's classes
  const calculateTeacherStats = () => {
    let totalClasses = 0;
    let totalPresent = 0;

    Object.values(studentStats).forEach(stat => {
      totalClasses += stat.totalClasses;
      totalPresent += stat.attendedClasses;
    });

    stats.averageAttendance = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
  };

  calculateTeacherStats();

  const handleManualAttendance = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setManualAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const saveManualAttendance = async () => {
    if (!selectedSubject) {
      alert('Please select a subject first.');
      return;
    }

    const newRecords = Object.entries(manualAttendance).map(([studentId, status]) => ({
      studentId,
      subjectId: selectedSubject,
      date: selectedDate,
      status,
      markedBy: currentUser.id,
      isManual: true
    }));

    try {
      const result = await appData.markAttendance(newRecords);
      if (result) {
        setManualAttendance({});
        // Reload student stats
        const stats: {[key: string]: AttendanceStats} = {};
        for (const student of departmentStudents) {
          const studentStat = await appData.getUserAttendanceStats(student.id);
          if (studentStat) {
            stats[student.id] = studentStat;
          }
        }
        setStudentStats(stats);
        alert('Attendance saved successfully!');
      }
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Failed to save attendance. Please try again.');
    }
  };

  const getSubjectAttendanceData = () => {
    return teacherSubjects.map(subject => {
      let totalPresent = 0;
      let totalClasses = 0;

      departmentStudents.forEach(student => {
        const stats = studentStats[student.id];
        if (stats) {
          const subjectStat = stats.subjectWise.find(s => s.subjectId === subject.id);
          if (subjectStat) {
            totalPresent += subjectStat.attendedClasses;
            totalClasses += subjectStat.totalClasses;
          }
        }
      });

      const percentage = totalClasses > 0 ? (totalPresent / totalClasses) * 100 : 0;

      return {
        subject: subject.code,
        percentage: Math.round(percentage),
        present: totalPresent,
        total: totalClasses
      };
    });
  };

  const filteredStudents = departmentStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (activeSection === 'dashboard') {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Subjects</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubjects}</div>
              <p className="text-xs text-muted-foreground">Assigned courses</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">In my department</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Classes Today</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.classesToday}</div>
              <p className="text-xs text-muted-foreground">Scheduled classes</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageAttendance}%</div>
              <p className="text-xs text-muted-foreground">Across all classes</p>
            </CardContent>
          </Card>
        </div>

        <AttendanceCharts
          title="My Classes Analytics"
          barData={getSubjectAttendanceData()}
          showPieChart={false}
          showLineChart={false}
        />
      </div>
    );
  }

  if (activeSection === 'attendance') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Mark Attendance</h2>
          <div className="flex gap-4">
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {teacherSubjects.map(subject => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name} ({subject.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
            />
            <Button onClick={saveManualAttendance} disabled={!selectedSubject}>
              <Save className="h-4 w-4 mr-2" />
              Save Attendance
            </Button>
          </div>
        </div>

        {selectedSubject && (
          <>
            <div className="flex items-center gap-4 mb-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Student Attendance</CardTitle>
                <CardDescription>
                  Mark attendance for {teacherSubjects.find(s => s.id === selectedSubject)?.name} on {selectedDate}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Present</TableHead>
                      <TableHead>Late</TableHead>
                      <TableHead>Absent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map(student => {
                      const currentStatus = manualAttendance[student.id];
                      return (
                        <TableRow key={student.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {student.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              {student.name}
                            </div>
                          </TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>
                            <Checkbox
                              checked={currentStatus === 'present'}
                              onCheckedChange={(checked) => 
                                checked && handleManualAttendance(student.id, 'present')
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Checkbox
                              checked={currentStatus === 'late'}
                              onCheckedChange={(checked) => 
                                checked && handleManualAttendance(student.id, 'late')
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Checkbox
                              checked={currentStatus === 'absent'}
                              onCheckedChange={(checked) => 
                                checked && handleManualAttendance(student.id, 'absent')
                              }
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    );
  }

  if (activeSection === 'students') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">My Students</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>

        {appData.error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{appData.error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map(student => {
            const stats = studentStats[student.id];
            
            if (!stats) {
              return (
                <Card key={student.id}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{student.name}</CardTitle>
                        <CardDescription>{student.email}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center text-muted-foreground">
                      Loading attendance data...
                    </div>
                  </CardContent>
                </Card>
              );
            }
            
            return (
              <Card key={student.id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {student.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{student.name}</CardTitle>
                      <CardDescription>{student.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label>Total Classes</Label>
                        <p className="font-medium">{stats.totalClasses}</p>
                      </div>
                      <div>
                        <Label>Attended</Label>
                        <p className="font-medium">{stats.attendedClasses}</p>
                      </div>
                    </div>
                    <div>
                      <Label>Overall Attendance</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${stats.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{Math.round(stats.percentage)}%</span>
                      </div>
                    </div>
                    <Badge 
                      variant={stats.percentage >= 75 ? "default" : "destructive"}
                      className="w-full justify-center"
                    >
                      {stats.percentage >= 75 ? "Good Standing" : "Low Attendance"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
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
          {teacherSubjects.map(subject => {
            // Calculate subject-specific stats
            let totalClasses = 0;
            let totalPresent = 0;
            
            departmentStudents.forEach(student => {
              const stats = studentStats[student.id];
              if (stats) {
                const subjectStat = stats.subjectWise.find(s => s.subjectId === subject.id);
                if (subjectStat) {
                  totalClasses += subjectStat.totalClasses;
                  totalPresent += subjectStat.attendedClasses;
                }
              }
            });
            
            const avgAttendance = totalClasses > 0 ? (totalPresent / totalClasses) * 100 : 0;
            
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
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label>Students Enrolled</Label>
                        <p className="font-medium">{departmentStudents.length}</p>
                      </div>
                      <div>
                        <Label>Total Classes</Label>
                        <p className="font-medium">{Math.round(totalClasses / Math.max(departmentStudents.length, 1))}</p>
                      </div>
                    </div>
                    <div>
                      <Label>Average Attendance</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${avgAttendance}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{Math.round(avgAttendance)}%</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedSubject(subject.id);
                          // Note: We can't change activeSection from here since it's controlled by parent
                          // In a real app, this would trigger navigation or open a modal
                        }}
                      >
                        <UserCheck className="h-3 w-3 mr-1" />
                        Mark Attendance
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeSection === 'analytics') {
    return (
      <div className="p-6">
        <AttendanceCharts
          title="Teacher Analytics Dashboard"
          barData={getSubjectAttendanceData()}
          showPieChart={false}
          showLineChart={false}
        />
      </div>
    );
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Welcome, {currentUser.name}</CardTitle>
          <CardDescription>
            Manage your classes and track student attendance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Select a section from the sidebar to get started.</p>
        </CardContent>
      </Card>
    </div>
  );
}