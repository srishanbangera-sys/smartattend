import React from 'react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarProvider, SidebarTrigger } from './ui/sidebar';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  BarChart3, 
  Settings, 
  LogOut,
  School,
  UserCheck,
  Calendar,
  PieChart
} from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  onLogout: () => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const getNavigationItems = (role: string) => {
  const commonItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  ];

  switch (role) {
    case 'principal':
      return [
        ...commonItems,
        { id: 'colleges', label: 'College Management', icon: School },
        { id: 'departments', label: 'Departments', icon: BookOpen },
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: PieChart },
        { id: 'settings', label: 'Settings', icon: Settings },
      ];
    case 'hod':
      return [
        ...commonItems,
        { id: 'department', label: 'My Department', icon: BookOpen },
        { id: 'teachers', label: 'Teachers', icon: Users },
        { id: 'students', label: 'Students', icon: GraduationCap },
        { id: 'subjects', label: 'Subjects', icon: BookOpen },
        { id: 'analytics', label: 'Analytics', icon: PieChart },
      ];
    case 'teacher':
      return [
        ...commonItems,
        { id: 'attendance', label: 'Mark Attendance', icon: UserCheck },
        { id: 'students', label: 'My Students', icon: GraduationCap },
        { id: 'subjects', label: 'My Subjects', icon: BookOpen },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      ];
    case 'student':
      return [
        ...commonItems,
        { id: 'attendance', label: 'My Attendance', icon: Calendar },
        { id: 'subjects', label: 'My Subjects', icon: BookOpen },
      ];
    default:
      return commonItems;
  }
};

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'principal': return 'bg-purple-100 text-purple-800';
    case 'hod': return 'bg-blue-100 text-blue-800';
    case 'teacher': return 'bg-green-100 text-green-800';
    case 'student': return 'bg-orange-100 text-orange-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export function Layout({ children, currentUser, onLogout, activeSection, onSectionChange }: LayoutProps) {
  const navigationItems = getNavigationItems(currentUser.role);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar className="border-r">
          <SidebarHeader className="border-b px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary rounded-lg p-2">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">SmartAttend</h2>
                <p className="text-sm text-muted-foreground">AI Attendance System</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="px-4 py-4">
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onSectionChange(item.id)}
                    isActive={activeSection === item.id}
                    className="w-full justify-start gap-3"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          
          <SidebarFooter className="border-t p-4">
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={currentUser.profileImage} />
                <AvatarFallback>
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{currentUser.name}</p>
                <Badge variant="secondary" className={`text-xs mt-1 ${getRoleBadgeColor(currentUser.role)}`}>
                  {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                </Badge>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={onLogout}
              className="w-full justify-start gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </SidebarFooter>
        </Sidebar>
        
        <div className="flex-1 flex flex-col">
          <header className="border-b bg-card px-6 py-4 flex items-center justify-between">
            <SidebarTrigger className="md:hidden" />
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-semibold">
                {navigationItems.find(item => item.id === activeSection)?.label || 'Dashboard'}
              </h1>
            </div>
            <div className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </header>
          
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}