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
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  BarChart3, 
  Plus,
  Edit,
  Trash2,
  School
} from 'lucide-react';
import { User, Department, Subject } from '../../types';

interface PrincipalDashboardProps {
  currentUser: User;
  activeSection: string;
  appData: any;
}

export function PrincipalDashboard({ currentUser, activeSection, appData }: PrincipalDashboardProps) {
  const { users, departments, subjects, colleges, loading, error } = appData;
  
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    role: '',
    departmentId: ''
  });

  const [newDepartmentForm, setNewDepartmentForm] = useState({
    name: '',
    hodId: ''
  });

  const collegeData = colleges.find((c: any) => c.id === currentUser.collegeId);
  const collegeUsers = users.filter((u: any) => u.collegeId === currentUser.collegeId);
  const collegeDepartments = departments.filter((d: any) => d.collegeId === currentUser.collegeId);
  
  const stats = {
    totalStudents: collegeUsers.filter((u: any) => u.role === 'student').length,
    totalTeachers: collegeUsers.filter((u: any) => u.role === 'teacher').length,
    totalDepartments: collegeDepartments.length,
    totalSubjects: subjects.filter((s: any) => 
      collegeDepartments.some((d: any) => d.id === s.departmentId)
    ).length
  };

  const addUser = async () => {
    const userData = {
      name: newUserForm.name,
      email: newUserForm.email,
      role: newUserForm.role as User['role'],
      collegeId: currentUser.collegeId,
      departmentId: newUserForm.departmentId || undefined
    };
    
    const newUser = await appData.createUser(userData);
    if (newUser) {
      setNewUserForm({ name: '', email: '', role: '', departmentId: '' });
    }
  };

  const addDepartment = () => {
    // Note: Department creation would typically require backend API
    // For now, keeping as placeholder - would need to implement createDepartment in appData
    setNewDepartmentForm({ name: '', hodId: '' });
  };

  const removeUser = async (userId: string) => {
    await appData.deleteUser(userId);
  };

  const getDepartmentName = (departmentId?: string) => {
    if (!departmentId) return 'N/A';
    const dept = departments.find((d: any) => d.id === departmentId);
    return dept?.name || 'Unknown';
  };

  const getOverallAttendanceData = () => {
    // Simplified attendance data calculation
    // In a real app, this would come from the attendance records
    const totalStudents = collegeUsers.filter((u: any) => u.role === 'student').length;
    const presentPercentage = 85; // Mock percentage for demo
    
    return [
      { name: 'Present', value: presentPercentage, color: '#22c55e' },
      { name: 'Absent', value: 100 - presentPercentage, color: '#ef4444' }
    ];
  };

  const getDepartmentAttendanceData = () => {
    return collegeDepartments.map((dept: any) => {
      const deptStudents = collegeUsers.filter((u: any) => u.role === 'student' && u.departmentId === dept.id);
      // Mock percentage calculation for demo
      const percentage = Math.floor(Math.random() * 20) + 80; // 80-100% range
      
      return {
        subject: dept.name.split(' ').slice(0, 2).join(' '), // Shorten department names
        percentage: percentage,
        present: Math.floor(deptStudents.length * percentage / 100),
        total: deptStudents.length * 10 // Mock total classes
      };
    });
  };

  if (activeSection === 'dashboard') {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">Across all departments</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTeachers}</div>
              <p className="text-xs text-muted-foreground">Faculty members</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Departments</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalDepartments}</div>
              <p className="text-xs text-muted-foreground">Academic departments</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubjects}</div>
              <p className="text-xs text-muted-foreground">Active courses</p>
            </CardContent>
          </Card>
        </div>

        <AttendanceCharts
          title="College-wide Attendance Analytics"
          pieData={getOverallAttendanceData()}
          barData={getDepartmentAttendanceData()}
          showLineChart={false}
        />
      </div>
    );
  }

  if (activeSection === 'colleges') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">College Information</h2>
        </div>
        
        {collegeData && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <School className="h-5 w-5" />
                {collegeData.name}
              </CardTitle>
              <CardDescription>College Management and Information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">College ID</Label>
                  <p className="text-sm text-muted-foreground">{collegeData.id}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Contact Email</Label>
                  <p className="text-sm text-muted-foreground">{collegeData.contactEmail}</p>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-sm font-medium">Address</Label>
                  <p className="text-sm text-muted-foreground">{collegeData.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (activeSection === 'departments') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Departments</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Department
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Department</DialogTitle>
                <DialogDescription>Create a new department in your college</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dept-name">Department Name</Label>
                  <Input
                    id="dept-name"
                    value={newDepartmentForm.name}
                    onChange={(e) => setNewDepartmentForm({...newDepartmentForm, name: e.target.value})}
                    placeholder="Enter department name"
                  />
                </div>
                <div>
                  <Label htmlFor="hod">Head of Department</Label>
                  <Select
                    value={newDepartmentForm.hodId}
                    onValueChange={(value) => setNewDepartmentForm({...newDepartmentForm, hodId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select HOD" />
                    </SelectTrigger>
                    <SelectContent>
                      {collegeUsers.filter(u => u.role === 'hod' || u.role === 'teacher').map(user => (
                        <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={addDepartment} className="w-full">Add Department</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collegeDepartments.map((dept: any) => {
            const hod = users.find((u: any) => u.id === dept.hodId);
            const deptStudents = collegeUsers.filter((u: any) => u.role === 'student' && u.departmentId === dept.id);
            const deptTeachers = collegeUsers.filter((u: any) => u.role === 'teacher' && u.departmentId === dept.id);
            
            return (
              <Card key={dept.id}>
                <CardHeader>
                  <CardTitle>{dept.name}</CardTitle>
                  <CardDescription>Department Information</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Head of Department</Label>
                      <p className="text-sm text-muted-foreground">{hod?.name || 'Not assigned'}</p>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Students: {deptStudents.length}</span>
                      <span>Teachers: {deptTeachers.length}</span>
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

  if (activeSection === 'users') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">User Management</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="user-name">Full Name</Label>
                  <Input
                    id="user-name"
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({...newUserForm, name: e.target.value})}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Label htmlFor="user-email">Email</Label>
                  <Input
                    id="user-email"
                    type="email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({...newUserForm, email: e.target.value})}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="user-role">Role</Label>
                  <Select
                    value={newUserForm.role}
                    onValueChange={(value) => setNewUserForm({...newUserForm, role: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hod">Head of Department</SelectItem>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="student">Student</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(newUserForm.role === 'teacher' || newUserForm.role === 'student' || newUserForm.role === 'hod') && (
                  <div>
                    <Label htmlFor="user-department">Department</Label>
                    <Select
                      value={newUserForm.departmentId}
                      onValueChange={(value) => setNewUserForm({...newUserForm, departmentId: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {collegeDepartments.map((dept: any) => (
                          <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button onClick={addUser} className="w-full">Add User</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>Manage users in your college</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {collegeUsers.map((user: any) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{user.role}</Badge>
                    </TableCell>
                    <TableCell>{getDepartmentName(user.departmentId)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeUser(user.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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
          title="College Analytics Dashboard"
          pieData={getOverallAttendanceData()}
          barData={getDepartmentAttendanceData()}
          showLineChart={false}
        />
      </div>
    );
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Welcome, Principal {currentUser.name}</CardTitle>
          <CardDescription>
            Manage your college's attendance system and oversee all operations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Select a section from the sidebar to get started.</p>
        </CardContent>
      </Card>
    </div>
  );
}