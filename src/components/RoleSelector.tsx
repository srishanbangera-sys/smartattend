import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { User, GraduationCap, Users, BookOpen } from 'lucide-react';
import { User as UserType } from '../types';

interface RoleSelectorProps {
  onRoleSelect: (user: UserType) => void;
}

export function RoleSelector({ onRoleSelect }: RoleSelectorProps) {
  const sampleUsers: UserType[] = [
    {
      id: 'principal-001',
      name: 'Dr. Sarah Johnson',
      email: 'principal@university.edu',
      role: 'principal',
      collegeId: 'college-001',
      profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
    },
    {
      id: 'hod-001',
      name: 'Prof. Michael Chen',
      email: 'hod.cs@university.edu',
      role: 'hod',
      collegeId: 'college-001',
      departmentId: 'dept-cs-001',
      profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
    },
    {
      id: 'teacher-001',
      name: 'Dr. Emily Rodriguez',
      email: 'emily.rodriguez@university.edu',
      role: 'teacher',
      collegeId: 'college-001',
      departmentId: 'dept-cs-001',
      profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
    },
    {
      id: 'student-001',
      name: 'Alex Thompson',
      email: 'alex.thompson@student.university.edu',
      role: 'student',
      collegeId: 'college-001',
      departmentId: 'dept-cs-001',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    }
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'principal':
        return <User className="h-5 w-5" />;
      case 'hod':
        return <Users className="h-5 w-5" />;
      case 'teacher':
        return <BookOpen className="h-5 w-5" />;
      case 'student':
        return <GraduationCap className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'principal':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'hod':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'teacher':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'student':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="mb-2">Smart Attendance Management System</h1>
          <p className="text-muted-foreground">
            Select a role to access the dashboard (Demo Mode)
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {sampleUsers.map((user) => (
            <Card 
              key={user.id} 
              className="cursor-pointer transition-all hover:shadow-lg hover:scale-105"
              onClick={() => onRoleSelect(user)}
            >
              <CardHeader className="text-center pb-3">
                {user.profileImage && (
                  <div className="w-16 h-16 rounded-full mx-auto mb-3 overflow-hidden">
                    <img 
                      src={user.profileImage} 
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getRoleIcon(user.role)}
                  <Badge className={getRoleColor(user.role)}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{user.name}</CardTitle>
                <CardDescription className="text-sm">
                  {user.email}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button className="w-full" variant="outline">
                  Access Dashboard
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>This is a demo environment. Click any role to explore the system.</p>
        </div>
      </div>
    </div>
  );
}