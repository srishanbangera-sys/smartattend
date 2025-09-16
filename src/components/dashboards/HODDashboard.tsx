import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { AttendanceCharts } from '../charts/AttendanceCharts';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  BarChart3, 
  Plus,
  Edit,
  Trash2,
  Search,
  UserPlus
} from 'lucide-react';
import { 
  mockUsers, 
  mockSubjects, 
  mockDepartments,
  calculateAttendanceStats
} from '../../lib/mockData';
import { User, Subject } from '../../types';

interface HODDashboardProps {
  currentUser: User;
  activeSection: string;
}

export function HODDashboard({ currentUser, activeSection }: HODDashboardProps) {
  const [users, setUsers] = useState(mockUsers);
  const [subjects, setSubjects] = useState(mockSubjects);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newTeacherForm, setNewTeacherForm] = useState({
    name: '',
    email: ''
  });

  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    email: '',
    studentId: '',
    semester: ''
  });

  const [newSubjectForm, setNewSubjectForm] = useState({
    name: '',
    code: '',
    credits: '',
    teacherId: ''
  });

  // Get current department
  const currentDepartment = mockDepartments.find(d => d.id === currentUser.departmentId);
  
  // Get department users
  const departmentTeachers = users.filter(u => 
    u.role === 'teacher' && u.departmentId === currentUser.departmentId
  );
  
  const departmentStudents = users.filter(u => 
    u.role === 'student' && u.departmentId === currentUser.departmentId
  );

  const departmentSubjects = subjects.filter(s => s.departmentId === currentUser.departmentId);

  const stats = {
    totalTeachers: departmentTeachers.length,
    totalStudents: departmentStudents.length,
    totalSubjects: departmentSubjects.length,
    averageAttendance: 0
  };

  // Calculate department average attendance
  const calculateDepartmentStats = () => {
    let totalClasses = 0;
    let totalPresent = 0;

    departmentStudents.forEach(student => {
      const studentStats = calculateAttendanceStats(student.id);
      totalClasses += studentStats.totalClasses;
      totalPresent += studentStats.attendedClasses;
    });

    stats.averageAttendance = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
  };

  calculateDepartmentStats();

  const addTeacher = () => {
    const newTeacher: User = {
      id: `teacher-${Date.now()}`,
      name: newTeacherForm.name,
      email: newTeacherForm.email,
      role: 'teacher',
      collegeId: currentUser.collegeId,
      departmentId: currentUser.departmentId
    };
    setUsers([...users, newTeacher]);
    setNewTeacherForm({ name: '', email: '' });
  };

  const addStudent = () => {
    const newStudent: User = {
      id: `student-${Date.now()}`,
      name: newStudentForm.name,
      email: newStudentForm.email,
      role: 'student',
      collegeId: currentUser.collegeId,
      departmentId: currentUser.departmentId
    };
    setUsers([...users, newStudent]);
    setNewStudentForm({ name: '', email: '', studentId: '', semester: '' });
  };

  const addSubject = () => {
    const newSubject: Subject = {
      id: `subject-${Date.now()}`,
      name: newSubjectForm.name,
      code: newSubjectForm.code,
      credits: parseInt(newSubjectForm.credits),
      departmentId: currentUser.departmentId!,
      teacherId: newSubjectForm.teacherId
    };
    setSubjects([...subjects, newSubject]);
    setNewSubjectForm({ name: '', code: '', credits: '', teacherId: '' });
  };

  const removeUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
  };

  const removeSubject = (subjectId: string) => {
    setSubjects(subjects.filter(s => s.id !== subjectId));
  };

  const getSubjectAttendanceData = () => {
    return departmentSubjects.map(subject => {
      let totalPresent = 0;
      let totalClasses = 0;

      departmentStudents.forEach(student => {
        const stats = calculateAttendanceStats(student.id, subject.id);
        totalPresent += stats.attendedClasses;
        totalClasses += stats.totalClasses;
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

  const getStudentPerformanceData = () => {
    return departmentStudents.slice(0, 10).map(student => {
      const stats = calculateAttendanceStats(student.id);
      return {
        subject: student.name.split(' ')[0], // Use first name for chart
        percentage: Math.round(stats.percentage),
        present: stats.attendedClasses,
        total: stats.totalClasses
      };
    });
  };

  const filteredTeachers = departmentTeachers.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              <CardTitle className="text-sm font-medium">Teachers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTeachers}</div>
              <p className="text-xs text-muted-foreground">In my department</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">Enrolled students</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subjects</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubjects}</div>
              <p className="text-xs text-muted-foreground">Active courses</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageAttendance}%</div>
              <p className="text-xs text-muted-foreground">Department average</p>
            </CardContent>
          </Card>
        </div>

        <AttendanceCharts
          title={`${currentDepartment?.name} Analytics`}
          barData={getSubjectAttendanceData()}
          showPieChart={false}
          showLineChart={false}
        />
      </div>
    );
  }

  if (activeSection === 'department') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Department Overview</h2>
        </div>
        
        {currentDepartment && (
          <Card>
            <CardHeader>
              <CardTitle>{currentDepartment.name}</CardTitle>
              <CardDescription>Department Management and Information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">{stats.totalTeachers}</div>
                  <p className="text-sm text-muted-foreground">Faculty Members</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">{stats.totalStudents}</div>
                  <p className="text-sm text-muted-foreground">Students Enrolled</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold mb-2">{stats.averageAttendance}%</div>
                  <p className="text-sm text-muted-foreground">Average Attendance</p>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Recent Performance</h3>
                <AttendanceCharts
                  barData={getStudentPerformanceData()}
                  showPieChart={false}
                  showLineChart={false}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (activeSection === 'teachers') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Teachers Management</h2>
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Teacher
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Teacher</DialogTitle>
                  <DialogDescription>Create a new teacher account for your department</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="teacher-name">Full Name</Label>
                    <Input
                      id="teacher-name"
                      value={newTeacherForm.name}
                      onChange={(e) => setNewTeacherForm({...newTeacherForm, name: e.target.value})}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="teacher-email">Email</Label>
                    <Input
                      id="teacher-email"
                      type="email"
                      value={newTeacherForm.email}
                      onChange={(e) => setNewTeacherForm({...newTeacherForm, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                  <Button onClick={addTeacher} className="w-full">Add Teacher</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map(teacher => {
            const teacherSubjects = departmentSubjects.filter(s => s.teacherId === teacher.id);
            
            return (
              <Card key={teacher.id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {teacher.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{teacher.name}</CardTitle>
                      <CardDescription>{teacher.email}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Assigned Subjects</Label>
                      <div className="space-y-1 mt-1">
                        {teacherSubjects.map(subject => (
                          <Badge key={subject.id} variant="secondary" className="text-xs">
                            {subject.code} - {subject.name}
                          </Badge>
                        ))}
                        {teacherSubjects.length === 0 && (
                          <p className="text-sm text-muted-foreground">No subjects assigned</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeUser(teacher.id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Remove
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

  if (activeSection === 'students') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Students Management</h2>
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Student</DialogTitle>
                  <DialogDescription>Enroll a new student in your department</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="student-name">Full Name</Label>
                    <Input
                      id="student-name"
                      value={newStudentForm.name}
                      onChange={(e) => setNewStudentForm({...newStudentForm, name: e.target.value})}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="student-email">Email</Label>
                    <Input
                      id="student-email"
                      type="email"
                      value={newStudentForm.email}
                      onChange={(e) => setNewStudentForm({...newStudentForm, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="student-id">Student ID</Label>
                      <Input
                        id="student-id"
                        value={newStudentForm.studentId}
                        onChange={(e) => setNewStudentForm({...newStudentForm, studentId: e.target.value})}
                        placeholder="Enter student ID"
                      />
                    </div>
                    <div>
                      <Label htmlFor="semester">Semester</Label>
                      <Select
                        value={newStudentForm.semester}
                        onValueChange={(value) => setNewStudentForm({...newStudentForm, semester: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                            <SelectItem key={sem} value={sem.toString()}>Semester {sem}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={addStudent} className="w-full">Add Student</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map(student => {
            const stats = calculateAttendanceStats(student.id);
            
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
                  <div className="space-y-3">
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
                      <Label>Attendance Rate</Label>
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
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeUser(student.id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Remove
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

  if (activeSection === 'subjects') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Subjects Management</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Subject
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Subject</DialogTitle>
                <DialogDescription>Create a new subject for your department</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="subject-name">Subject Name</Label>
                  <Input
                    id="subject-name"
                    value={newSubjectForm.name}
                    onChange={(e) => setNewSubjectForm({...newSubjectForm, name: e.target.value})}
                    placeholder="Enter subject name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="subject-code">Subject Code</Label>
                    <Input
                      id="subject-code"
                      value={newSubjectForm.code}
                      onChange={(e) => setNewSubjectForm({...newSubjectForm, code: e.target.value})}
                      placeholder="e.g., CS301"
                    />
                  </div>
                  <div>
                    <Label htmlFor="credits">Credits</Label>
                    <Input
                      id="credits"
                      type="number"
                      value={newSubjectForm.credits}
                      onChange={(e) => setNewSubjectForm({...newSubjectForm, credits: e.target.value})}
                      placeholder="Enter credits"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="teacher">Assign Teacher</Label>
                  <Select
                    value={newSubjectForm.teacherId}
                    onValueChange={(value) => setNewSubjectForm({...newSubjectForm, teacherId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      {departmentTeachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={addSubject} className="w-full">Add Subject</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Department Subjects</CardTitle>
            <CardDescription>Manage subjects and teacher assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Assigned Teacher</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departmentSubjects.map(subject => {
                  const teacher = users.find(u => u.id === subject.teacherId);
                  return (
                    <TableRow key={subject.id}>
                      <TableCell>{subject.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{subject.code}</Badge>
                      </TableCell>
                      <TableCell>{subject.credits}</TableCell>
                      <TableCell>{teacher?.name || 'Unassigned'}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeSubject(subject.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (activeSection === 'analytics') {
    return (
      <div className="p-6">
        <AttendanceCharts
          title="Department Analytics Dashboard"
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
          <CardTitle>Welcome, HOD {currentUser.name}</CardTitle>
          <CardDescription>
            Manage your department's teachers, students, and subjects.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Select a section from the sidebar to get started.</p>
        </CardContent>
      </Card>
    </div>
  );
}